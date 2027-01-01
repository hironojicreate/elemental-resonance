/* 律合わせ：きまり（画面に触れない計算。本番・予測・自動の打ち手で同じものを使う）
   元素 0火 1水 2風 3土（^1 が反対）。隅 0熱(火風) 1乾(火土) 2湿(水風) 3冷(水土) */
(function (root) {
const ADJ = [[0, 2], [0, 3], [1, 2], [1, 3]], OPP = e => e ^ 1, TOP = 9;
const tier = p => p <= 0 ? 0 : p < 3 ? 1 : p < 6 ? 2 : p < 9 ? 3 : 4;   // 雫・輝石・光核・真理
const LIFT = p => p < 3 ? 3 : p < 6 ? 6 : 9;                             // 光〈昇華〉：次の段のはじめ
const UP = { grow: 1, free: 1, guard: 2, even: 2, tune: 3, dawn: 1 };    // 上の句（きっかけ）の力
const LOW = { spark: 3, heal: 2, draw: 1, soil: 2, dusk: 3, hold: 1 };   // 下の句（はたらき）の力
const power = (s, K) => (K && K.UP || UP)[s.u] * (K && K.LOW || LOW)[s.l];

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// o = { deck, foes, skills[4], hp, maxHp, rnd, fixed }　fixed なら deck の並びのまま上から引く
function start(o) {
  const r = o.rnd || Math.random;
  return { p: [0, 0, 0, 0], veil: [0, 0, 0, 0], sk: (o.skills || [null, null, null, null]).slice(), draw: o.fixed ? o.deck.slice().reverse() : shuffle(o.deck, r), hand: [], disc: [],
    q: o.foes.map(f => ({ ...f, hp0: f.hp })), hp: o.hp, max: o.maxHp, plays: 0, base: 3, lim: 5, turn: 0, calm: 0, tune: 0, hush: false, fresh: false, over: 0, used: [0, 0], rung: [0, 0, 0, 0],
    K: o.K, rnd: r, st: { rel: 0, prod: 0, ring: 0, big: 0, hurt: 0 } };
}
function copy(S) { return { ...S, p: S.p.slice(), veil: S.veil.slice(), draw: S.draw.slice(), hand: S.hand.slice(), disc: S.disc.slice(), q: S.q.map(f => ({ ...f })), used: S.used.slice(), rung: S.rung.slice(), st: { ...S.st } }; }
const foe = S => S.q[0];
function drawN(S, n, F) {
  for (let i = 0; i < n; i++) {
    if (S.sim) { S.unk = (S.unk || 0) + 1; continue; }            // 予測では、引く札の中身は分からない
    if (!S.draw.length) { if (!S.disc.length) return; S.draw = shuffle(S.disc, S.rnd); S.disc = []; }
    const c = S.draw.pop(); S.hand.push(c); F && F.push({ ev: 'draw', c });
  }
}
const refill = (S, F) => drawN(S, Math.max(0, S.lim - S.hand.length - (S.unk || 0)), F);
// 主のきまり：rise 攻めが強くなる／ebb 座が1ずつ引く／spin 律が隣へ回る／shell 小さい払いをはね返す／cycle 攻めの元素が移る／echo ぴったり0でないと余りが戻る
const SPIN = [2, 0, 3, 1], CYCLE = [2, 3, 1, 0];                         // 隅は時計まわりに、元素は 火→風→水→土 の順に
function beginTurn(S, F) { S.turn++; const sp = foe(S); if (sp && sp.spin && S.turn > 1 && S.sk.some(Boolean)) { S.sk = SPIN.map(c => S.sk[c]); F && F.push({ ev: 'spin' }); } S.plays = S.base; S.hush = false; S.fresh = false; S.used = [0, 0]; S.rung = [0, 0, 0, 0]; refill(S, F); act(S, F, x => x.emit('dawn', -1)); }

// ひと手。中で起きた出来事が律を鳴らす。律はそれぞれ一手番に一度（調律すると、また鳴れる）
function act(S, F, fn) {
  const Q = [];
  const x = {
    emit(t, e) { Q.push([t, e]); },
    grow(e, n) { const a = S.p[e], b = Math.min(TOP, a + n); if (b <= a) return; S.p[e] = b; F && F.push({ ev: 'grow', e, a, b }); x.emit('grow', e); if (b === S.p[OPP(e)]) x.emit('even', e); },
    hit(n, src) {
      const f = foe(S); if (!f || S.over || n <= 0) return;
      if (f.shell && n < f.shell && src === 'free') { F && F.push({ ev: 'clink', n }); return; }
      const a = f.hp; f.hp -= n; F && F.push({ ev: 'hit', n, a, left: f.hp, src });
      if (f.hp < 0 && f.echo) { f.hp = -f.hp; F && F.push({ ev: 'echo', hp: f.hp }); return; }   // こだま：余りだけ、乱れが戻る
      if (f.hp > 0) return;
      const exact = f.hp === 0; S.q.shift(); S.calm++; S.fresh = true; F && F.push({ ev: exact ? 'tune' : 'calm', f, over: -f.hp });
      if (!S.q.length) { if (exact) S.tune++; S.over = 1; F && F.push({ ev: 'win' }); return; }
      F && F.push({ ev: 'next', f: S.q[0] });
      if (exact) { S.tune++; S.plays = Math.max(S.base, S.plays); S.used = [0, 0]; S.rung = [0, 0, 0, 0]; F && F.push({ ev: 'again' }); refill(S, F); x.emit('tune', -1); }
    },
  };
  fn(x);
  while (Q.length && !S.over) {
    const [t, e] = Q.shift();
    for (let c = 0; c < 4; c++) {
      const s = S.sk[c]; if (!s || S.rung[c] || s.u !== t || (e >= 0 && !ADJ[c].includes(e))) continue;
      S.rung[c] = 1; S.st.ring++; const n = power(s, S.K); F && F.push({ ev: 'ring', c, n });
      if (s.l === 'spark') x.hit(n, 'spark');
      else if (s.l === 'heal') { const a = S.hp; S.hp = Math.min(S.max, S.hp + n); F && F.push({ ev: 'heal', n: S.hp - a, hp: S.hp }); }
      else if (s.l === 'draw') drawN(S, n, F);
      else if (s.l === 'soil') { const [a, b] = ADJ[c]; x.grow(S.p[b] < S.p[a] ? b : a, n); }
      else if (s.l === 'dusk') { const f = foe(S); if (f) { const a = f.atk; f.atk = Math.max(0, f.atk - n); F && F.push({ ev: 'wane', a, b: f.atk }); } }
      else if (s.l === 'hold') { S.plays += n; F && F.push({ ev: 'plays', n }); }
      if (S.over) break;
    }
  }
}
function canPlay(S, c, t) {
  if (!c || S.plays <= 0 || S.over) return false;
  if (c.k === 'light') return S.p[t] > 0 && S.p[t] < TOP;
  if (c.k === 'pure') return S.p[t] > 0 && !S.veil[t];
  if (c.k === 'dark') return !S.hush && !!foe(S) && foe(S).atk > 0;
  return true;
}
// 手札の i 枚目を使う（t：光・無垢を重ねる座）
function play(S, i, t, F) {
  const c = S.hand[i]; if (!canPlay(S, c, t)) return false;
  S.hand.splice(i, 1); S.plays--; S.disc.push(c); F && F.push({ ev: 'play', c, t });
  act(S, F, x => {
    if (c.k === 'el') { x.grow(c.e, c.n); if (c.e2 != null) x.grow(c.e2, c.n2); }
    else if (c.k === 'light') x.grow(t, LIFT(S.p[t]) - S.p[t]);
    else if (c.k === 'pure') { S.veil[t] = 1; F && F.push({ ev: 'veil', e: t }); }
    else if (c.k === 'dark') { const f = foe(S); S.hush = true; F && F.push({ ev: 'hush', e: f.e, n: f.atk }); x.grow(f.e, f.atk); }
  });
  return true;
}
function lose(S, e, to, F) { if (S.veil[e]) { S.veil[e] = 0; F && F.push({ ev: 'kept', e }); return; } const a = S.p[e]; S.p[e] = to; F && F.push({ ev: 'shrink', e, a, b: to }); }
const canFree = (S, a) => !S.over && !S.used[a] && S.p[a * 2] > 0 && S.p[a * 2 + 1] > 0;
// 払う（a：0 縦＝火と水、1 横＝風と土）。力のかけ算だけ、混沌が鎮まる
function free(S, a, F) {
  if (!canFree(S, a)) return false;
  const u = a * 2, v = u + 1, P = S.p[u] * S.p[v]; S.used[a] = 1; S.st.rel++; S.st.prod += P; S.st.big = Math.max(S.st.big, P);
  F && F.push({ ev: 'free', a, x: S.p[u], y: S.p[v], P });
  act(S, F, x => { lose(S, u, 0, F); lose(S, v, 0, F); x.emit('free', u); x.emit('free', v); x.hit(P, 'free'); });
  return true;
}
// 手番の終わり：残った混沌が攻めてくる。反対の座が受け止め、余りが器を傷つける
function endTurn(S, F) {
  if (S.over) return; const f = foe(S);
  if (f && !S.hush && !S.fresh && f.atk > 0) {
    const o = OPP(f.e); F && F.push({ ev: 'attack', e: f.e, n: f.atk, o });
    act(S, F, x => {
      let n = f.atk; const s = S.p[o];
      if (s > 0) { const d = Math.min(s, n), kept = S.veil[o]; n = kept ? 0 : n - d; F && F.push({ ev: 'guard', e: o, d, kept }); lose(S, o, s - d, F); x.emit('guard', o); }
      if (n > 0) { S.hp -= n; S.st.hurt += n; F && F.push({ ev: 'hurt', n, hp: Math.max(0, S.hp) }); if (S.hp <= 0) { S.over = -1; F && F.push({ ev: 'lose' }); } }
    });
  }
  if (S.over || foe(S) !== f || S.fresh) return;
  if (f.ebb) { const es = [0, 1, 2, 3].filter(e => S.p[e] > 0); if (es.length) { F && F.push({ ev: 'ebb', es: es.slice() }); es.forEach(e => lose(S, e, Math.max(0, S.p[e] - f.ebb), F)); } }
  if (f.rise) { f.atk += f.rise; F && F.push({ ev: 'rise', n: f.rise, atk: f.atk }); }
  if (f.cycle) { f.e = CYCLE[f.e]; F && F.push({ ev: 'cycle', e: f.e }); }
}
root.RT = { ADJ, OPP, TOP, UP, LOW, power, tier, LIFT, mulberry, shuffle, start, copy, beginTurn, canPlay, play, canFree, free, endTurn, foe, CYCLE };
})(typeof window !== 'undefined' ? window : globalThis);
