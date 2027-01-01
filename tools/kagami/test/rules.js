// きまりの確かめと、画面と同じ計算での踏破率。 node tools/kagami/test/rules.js [旅の数] [深さ] [はじめの種] [打ち手 plan|long|rand] [札 fill|small|big|rest]
const { KG: K } = require('../../../kagami/engine.js'), A = require('assert');
const N = +process.argv[2] || 12, D = +process.argv[3] || 1, S0 = +process.argv[4] || 1, LV = process.argv[5] || 'plan', POL = process.argv[6] || 'fill';
// 下手な打ち手：long＝目の前のいちばん長い道、rand＝でたらめ。器や次の手番は考えない
const dumb = (S, r) => { const all = []; S.hand.forEach((a, i) => { if (!a.used && a.p > 0) for (const path of K.allPaths(S, i)) all.push({ i, path }); }); if (!all.length) return []; return [LV === 'rand' ? all[Math.floor(r() * all.length)] : all.reduce((b, m) => m.path.length > b.path.length ? m : b)]; };
{ const S = K.fresh(1); S.hand = [{ e: 0, p: 3, b: 3, used: false }]; S.sp = ['hikari', 'yami', 'muku'];
  const set = (...c) => { let id = 1; S.cols = [0, 1, 2, 3].map(k => (c[k] || []).map(([e, q]) => ({ id: id++, e, q }))); S.sp = ['hikari', 'yami', 'muku']; }, P = (...v) => v.map(([c, y]) => ({ c, y })), T = (...v) => K.trace(S, 0, P(...v));
  set([[0, 2], [0, 5]]); A.equal(T([0, 0], [0, 1]).p, 10); set([[0, 4]]); A.equal(T([0, 0]).why, 'big'); set([[1, 2], [0, 1]]); A.equal(T([0, 0], [0, 1]).p, 2);
  set([[1, 5], [0, 1]]); let t = T([0, 0]); A.ok(t.ended && t.steps[0].left === 2); A.equal(T([0, 0], [0, 1]).why, 'end'); set([[2, 1]]); A.equal(T([0, 0]).why, 'deaf'); set([[0, 1], [0, 1]]); A.equal(T([0, 1]).why, 'front');
  set([[0, 2], [0, 9]]); A.ok(K.place(S, 'hikari', 0, 1)); A.equal(T([0, 0], [0, 1]).p, 19); A.ok(!K.place(S, 'hikari', 0, 0));
  set([[0, 2], [1, 5], [1, 3]]); K.place(S, 'yami', 0, 1); t = T([0, 0], [0, 1], [0, 2]); A.equal(t.p, 13); A.equal(t.e, 1);
  set([[2, 6], [0, 2]]); K.place(S, 'muku', 0, 0); A.equal(K.bite(S), 0); A.equal(T([0, 0], [0, 1]).p, 5); K.walk(S, 0, P([0, 0], [0, 1])); A.ok(K.clear(S)); A.equal(S.hand[0].e, 0); A.equal(K.gain(S.hand[0]), 1);
  set([[1, 4]]); S.hand[0] = { e: 0, p: 3, b: 3, used: false }; K.walk(S, 0, P([0, 0])); A.equal(S.cols[0][0].q, 1); S.boss = 'flip'; const h = S.hp; A.equal(K.endRound(S), 1); A.equal(S.hp, h - 1); A.equal(S.cols[0][0].e, 0); A.equal(S.hand[0].p, 3); if (S0 === 1 && LV === 'plan') console.log('きまり：よし'); }
let win = 0, reach = 0, rd = 0, bt = 0; const t0 = Date.now(), lost = Array(12).fill(0);
for (let g = 0; g < N; g++) { const S = K.fresh(S0 * 1000 + g, D), r = K.rng(g + 5); for (; S.battle < 12; S.battle++) { K.deal(S); bt++; let n = 0; const h0 = S.hp;
    while (!K.clear(S) && S.hp > 0 && n++ < 30) { if (LV === 'plan') for (const m of K.plan(S)) m.k ? K.place(S, m.k, m.c, m.y) : K.walk(S, m.i, m.path); else for (let m; !K.clear(S) && (m = dumb(S, r)[0]);) K.walk(S, m.i, m.path); rd++; if (!K.clear(S)) K.endRound(S); }
    lost[S.battle] += h0 - S.hp; if (S.hp <= 0 || !K.clear(S)) break; K.grow(S); if (S.battle === 3 || S.battle === 7) { const c = ['hikari', 'yami', 'muku'].filter(k => !S.own.includes(k)); S.own.push(c[Math.floor(r() * c.length)]); }
    const w = [0, 0, 0, 0]; S.hand.forEach(a => w[a.e] += a.b); const O = K.offers(S), o = POL === 'small' ? O[0] : POL === 'big' ? O[2] : O.sort((x, y) => w[x.e] - w[y.e])[0]; if (POL === 'rest') { K.rest(S); continue; } let j = -1; if (S.hand.length >= K.MAX) S.hand.forEach((a, i) => { if (a.e === o.e && (j < 0 || a.b < S.hand[j].b)) j = i; }); A.ok(K.take(S, o, j)); }
  reach += S.battle; if (S.battle === 12) win++; }
console.log(`深さ${D} ${LV} ${POL}：踏破 ${win}/${N} 到達 ${(reach / N).toFixed(1)} 手番/戦 ${(rd / bt).toFixed(2)} 傷 ${lost.map(x => (x / N).toFixed(0)).join(' ')}（${((Date.now() - t0) / 1000).toFixed(0)}秒）`);
