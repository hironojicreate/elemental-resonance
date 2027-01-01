// 旅を通しで試す：node trip-sim.js 打ち手 深さ 秒 → 砕けた回数・戦いごとの傷
const { E, BOT } = require('./bots.js'); require('../../ritsu/trip.js'); const T = globalThis.TRIP;
function battle(bot, o, max = 40) { const S = E.start(o); while (!S.over && S.turn < max) { E.beginTurn(S); if (S.over) break; BOT[bot](S); E.endTurn(S); } if (!S.over) S.over = -1; return S; }
function trip(bot, seed, depth, opt = {}) {
  const r = E.mulberry(seed), G = { hp: T.P.max, max: T.P.max, deck: T.DECK0(), ups: ['grow'], lows: [] }, log = [];
  const sk = () => { if (opt.noSk) return [null, null, null, null]; const o = [null, null, null, null], n = Math.min(4, G.ups.length, G.lows.length), pos = [0, 3, 1, 2], u = G.ups.slice(-n), l = G.lows.slice(-n); for (let i = 0; i < n; i++) o[pos[i]] = { u: u[i], l: l[i] }; return o; };
  const sumOf = () => { const s = [0, 0, 0, 0]; for (const c of G.deck) if (c.k === 'el') { s[c.e] += c.n; if (c.e2 != null) s[c.e2] += c.n2; } return s; };
  const fight = (foes, tag) => { let hp = G.hp, sh = 0; for (;;) { const S = battle(bot, { deck: G.deck, foes, hp, maxHp: G.max, skills: sk(), rnd: r }); if (S.over === 1) { log.push([tag, sh, hp - S.hp, S.turn, S.tune / S.calm, S.st.ring / S.turn]); G.hp = Math.min(G.max, S.hp + T.P.heal); G.exact = S.last; return; } sh++; if (sh > 9) { log.push([tag, sh, hp, 40, 0, 0]); return; } hp = Math.max(G.hp, Math.ceil(G.max * .7)); } };
  const pick = o => { if (bot === 'rand') return G.deck.push(o[0]); const s = sumOf(), m = Math.min(...s), sc = c => c.k === 'el' ? c.n + (c.n2 || 0) * .9 - (s[c.e] - m) * .1 : 3.8; G.deck.push(o.sort((a, b) => sc(b) - sc(a))[0]); };
  const order = [0, ...E.shuffle([1, 2, 3], r)];
  for (let k = 0; k < 4; k++) { const L = order[k], sd = seed * 7 + k * 53, f = k === 0 && depth === 1;
    fight(T.foes(L, k, 0, sd, depth, f), k * 3); if (f) G.deck.push(T.SPECIAL()[Math.floor(r() * 3)]); else pick(T.picks(k, 0, sd, G.deck));
    G.lows.push(T.GIFT[L].l); if (L) G.ups.push(T.GIFT[L].u);
    fight(T.foes(L, k, 1, sd, depth, f), k * 3 + 1); pick(T.picks(k, 1, sd, G.deck)); if (!L) { G.ups.push('free'); G.lows.push('heal'); }
    if (k) { if (G.hp < G.max * .6) G.hp = Math.min(G.max, G.hp + 15); else G.deck.filter(T.canPolish).sort((a, b) => a.n - b.n).slice(0, 2).forEach(T.polish); }
    fight(T.foes(L, k, 2, sd, depth, f), k * 3 + 2); G.max += T.P.grow; G.hp = G.max; G.deck.push(T.SPECIAL()[Math.floor(r() * 3)]); if (k === 2) G.lows.push('dusk'); }
  G.ups.push('tune'); fight(T.finale(depth), 12); return log;
}
if (require.main === module) { const [, , bot, d = '1', sec = '20', o = ''] = process.argv, t = Date.now(); let n = 0; const A = Array.from({ length: 13 }, () => [0, 0, 0, 0, 0]); let tot = 0, clean = 0;
  while (Date.now() - t < sec * 1e3 && n < 300) { const L = trip(bot, 1 + n * 7919, +d, o === 'nosk' ? { noSk: 1 } : {}); n++; let s = 0; for (const [t, ...v] of L) { v.forEach((x, i) => A[t][i] += x); s += v[0]; } tot += s; clean += s === 0; }
  const f = (i, q) => A.map(a => (a[i] / n).toFixed(q)).join(' '); console.log(`${bot}${o} 深さ${d} ${n}回　砕けた ${(tot / n).toFixed(2)}回／旅　無傷の旅 ${(clean / n * 100).toFixed(0)}%\n 砕け ${f(0, 2)}\n 傷　 ${f(1, 0)}\n 手番 ${f(2, 1)}\n 調律 ${f(3, 2)}\n 律/番 ${f(4, 1)}`); }
module.exports = { trip };
