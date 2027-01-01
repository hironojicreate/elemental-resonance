/* 律合わせ：旅のきまり（画面に触れない計算）。国ごとの混沌、札の選び、育ちかた。自動の打ち手の試算も、これを使う */
(function (root) {
const RT = root.RT, { mulberry, shuffle } = RT;
let CID = 0;
const el = (e, n, e2, n2) => ({ id: ++CID, k: 'el', e, n, ...(e2 != null ? { e2, n2 } : {}) }), sp = k => ({ id: ++CID, k });
const fixIds = deck => { for (const c of deck) CID = Math.max(CID, c.id); };
// はじめの札：四元素それぞれ 1・2・2。最初の一戦は、この並びのまま引く
const DECK0 = () => [el(0, 2), el(1, 2), el(2, 1), el(3, 2), el(1, 1), el(2, 2), el(3, 1), el(0, 1), el(0, 2), el(1, 2), el(2, 2), el(3, 2)];
const foe = (name, e, atk, hp, x) => ({ name, e, atk, hp, ...x });
// 乱れは、かならず九九で作れる数にする（どの混沌も、ぴったり0にできる）
const KUKU = [...new Set([2, 3, 4, 5, 6, 7, 8, 9].flatMap(a => [2, 3, 4, 5, 6, 7, 8, 9].map(b => a * b)))].sort((a, b) => a - b);
const snap = v => KUKU.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
const NAMES = [
  ['火の揺らぎ', '煤の子', '渦まく灰', '灼けた鎖', '業火の獣', '燠のむれ'],
  ['霧の子', '泡の群れ', '冷たい手', '黒い潮', '氷の骨', '底なしの目'],
  ['つむじ風', 'ちぎれ雲', '帰らぬ声', 'からの巣', '砂のつばさ', '風切りの刃'],
  ['泥の塊', '焼けた泥', '石の群れ', '根のない木', '崖の影', '眠らぬ岩'],
];
const LORD = [
  { name: '燃えつきぬ炉', x: { rise: 1 }, pre: { rise: 1 } },
  { name: '凪の底', x: { ebb: 1 }, pre: { ebb: 1 } },
  { name: '帰らぬ風', x: { spin: 1 }, pre: { spin: 1 } },
  { name: '眠れぬ山', x: { shell: 12 }, pre: { shell: 8 } },
];
const TRAIT = {
  rise: { t: '荒ぶる', d: '手番ごとに、攻めが1ずつ強くなる' },
  ebb: { t: '引き潮', d: '手番の終わりに、四つの座の力が1ずつ引く' },
  spin: { t: 'つむじ', d: '手番のはじめに、四隅の律がひとつ隣へ回る' },
  shell: { t: '殻', d: 'より小さい払いを、はね返す' },
  echo: { t: 'こだま', d: 'ぴったり0でないと、余りのぶんだけ乱れが戻る' },
  cycle: { t: '移ろい', d: '手番ごとに、攻めの元素が変わる' },
};
const P = { hp: [6, 14.5, 23, 32], atk: [3.2, 7.5, 11, 14.5], lord: [36, 48, 56, 72], latk: [5, 8, 12, 15], max: 30, grow: 5, heal: 10, fin: [11, 13, 14, 15, 16] };
// 国 L を k 番目（0〜3）に訪れたときの、j 番目の戦い（2 が主）。first は旅のはじめの、決まった三戦
const FIRST = [
  [foe('火の揺らぎ', 0, 2, 4), foe('煤の子', 0, 3, 6), foe('熱い風', 2, 3, 9)],
  [foe('渦まく灰', 2, 3, 8), foe('業火の獣', 0, 5, 12), foe('焼けた泥', 3, 4, 10), foe('灼けた鎖', 0, 5, 16)],
  [foe('炉の番人', 3, 5, 12), foe('ふいごの風', 2, 5, 16), foe('燃えつきぬ炉', 0, 5, 36, { rise: 1, lord: 1 })],
];
function foes(L, k, j, seed, depth = 1, first = false) {
  if (first) return FIRST[j].map(f => ({ ...f }));
  const r = mulberry(seed + L * 101 + j * 1009 + 7), hpx = 1 + .12 * (depth - 1), ax = 1 + .10 * (depth - 1), n = j === 2 ? 2 : 3 + (k > 1 ? 1 : 0), out = [], used = {};
  for (let i = 0; i < n; i++) {
    const e = r() < .5 ? L : Math.floor(r() * 4), ns = NAMES[e].filter(x => !used[x]), name = ns[Math.floor(r() * ns.length)]; used[name] = 1;
    const hp = snap(P.hp[k] * hpx * (.72 + .2 * i + .2 * j + r() * .22)), atk = Math.max(1, Math.round(P.atk[k] * ax * (.8 + .12 * i + .12 * j + r() * .25)));
    out.push(foe(name, e, atk, hp, j === 1 && i === n - 1 ? LORD[L].pre : {}));
  }
  if (j === 2) out.push(foe(LORD[L].name, L, Math.round(P.latk[k] * ax), depth > 1 ? snap(P.lord[k] * hpx) : P.lord[k], { ...LORD[L].x, lord: 1 }));
  return out;
}
const finale = (depth = 1) => { const a = i => Math.round(P.fin[i] * (1 + .10 * (depth - 1))); return [foe('離れた火', 0, a(0), 16, { rise: 1 }), foe('離れた水', 1, a(1), 36, { ebb: 1 }), foe('離れた土', 3, a(2), 49, { shell: 12 }), foe('離れた風', 2, a(3), 64, { spin: 1 }), foe('はじまりの穴', 0, a(4), 81, { echo: 1, cycle: 1, lord: 1 })]; };
// 札を一枚選ぶ：大きな元素の札／双子の札／そのほか
function picks(k, j, seed, deck) {
  const r = mulberry(seed + k * 31 + j * 577 + 99), hi = [3, 3, 4, 4][k], ri = n => Math.floor(r() * n), sum = [0, 0, 0, 0]; for (const c of deck) if (c.k === 'el') { sum[c.e] += c.n; if (c.e2 != null) sum[c.e2] += c.n2; }
  const weak = sum.indexOf(Math.min(...sum)), a = r() < .5 ? weak : ri(4), o = [el(a, hi)];
  if (k >= 1 && r() < .35) { const ax = ri(2) * 2; o.push(el(ax, hi - 1, ax + 1, hi - 1)); } else o.push(el(ri(2), hi - 1, 2 + ri(2), hi - 1));
  let b = ri(4); if (b === a) b = (b + 1) % 4; o.push(r() < .45 ? sp(['light', 'dark', 'pure'][ri(3)]) : el(b, hi)); return o;
}
const SPECIAL = () => ['light', 'dark', 'pure'].map(sp);
const canPolish = c => c.k === 'el' && (c.e2 == null ? c.n < 6 : c.n < 5), polish = c => { c.n++; if (c.e2 != null) c.n2++; };
// 荒ぶる混沌：寄り道の一戦。強い一体
function wild(L, k, seed, depth = 1) { const r = mulberry(seed + 4242 + L * 17), e = Math.floor(r() * 4), t = ['rise', 'ebb', 'shell', 'cycle'][Math.floor(r() * 4)], hpx = 1 + .12 * (depth - 1), ax = 1 + .10 * (depth - 1); return [foe('荒ぶる混沌', e, Math.round(P.atk[k] * ax * 1.25), snap(P.hp[k] * hpx * 1.9), { [t]: t === 'shell' ? 10 : 1, wild: 1 })]; }
// 国でもらう句。上の句は師の字、下の句は出会う人の字
const GIFT = [{ u: 'free', l: 'spark' }, { u: 'even', l: 'hold' }, { u: 'dawn', l: 'draw' }, { u: 'guard', l: 'soil' }];
root.TRIP = { el, sp, fixIds, DECK0, foes, finale, picks, SPECIAL, canPolish, polish, wild, GIFT, TRAIT, LORD, P, KUKU, snap };
})(typeof window !== 'undefined' ? window : globalThis);
