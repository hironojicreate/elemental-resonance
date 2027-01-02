/* 律合わせ：画面・操作・旅の流れ */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $('#stage'), ui = $('#ui'), { cards: C, CALM } = BD;
const wait = ms => new Promise(r => setTimeout(r, CALM ? Math.min(ms, 20) : ms));
// 記録の枠は三つ。枠ごとに、旅(v2)・結末など(rec)・戦いの途中(bt)を分けて持つ。一つ目の枠は、枠ができる前の記録をそのまま使う
const KEY_SND = 'ritsu.snd', KEY_SLOT = 'ritsu.slot', keyOf = (k, n) => `ritsu.${k}${n > 1 ? '.' + n : ''}`;
let slot = 1;
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
let G = null, mode = '', wide = false;          // G：旅の記録（一段ごとに保存）
const recOf = n => ({ clears: 0, ends: [], depth: 1, seen: {}, ...(load(keyOf('rec', n)) || {}) }), tripOf = n => { const g = load(keyOf('v2', n)); return g && g.ch && !(g.ch === 'pro' && !g.i) ? g : null; };
const drop = (...ks) => { for (const k of ks) try { localStorage.removeItem(keyOf(k, slot)); } catch (e) { } };
let REC = null; const saveRec = () => store(keyOf('rec', slot), REC), useSlot = n => { slot = n; REC = recOf(n); store(KEY_SLOT, n); };
useSlot([1, 2, 3].includes(load(KEY_SLOT)) ? load(KEY_SLOT) : 1);
const saveTrip = () => { G.at = Date.now(); store(keyOf('v2', slot), G); }, btKey = () => [G.seed, G.ch, G.L, G.i, G.done.length].join();
const saveBt = () => { const { rnd, ...o } = S; store(keyOf('bt', slot), { key: btKey(), tut, S: o }); saveTrip(); };   // 戦いは一手ごとに保存
{ const s = load(KEY_SND); RS.level = s === false ? 0 : typeof s === 'number' ? s : 2; }

/* ── 部品 ── */
const ic = { up: 'M6 1 11 10H1z', down: 'M6 11 1 2h10z', left: 'M1 6 10 1v10z', right: 'M11 6 2 11V1z' };
const ritsu = s => { const n = RT.power(s), L = SHIMO[s.l]; return `<span class="ritsu"><span class="ku k${KAMI[s.u].t.length}"><span class="kami">${KAMI[s.u].t}</span><span class="shimo f-${s.l}">${L.t}</span></span><small style="background-image:url(art/${L.art}.jpg)"><span>${L.s(n)}</span></small></span>`; };
const cardIn = c => c.k !== 'el' ? `<img alt="" src="art/${c.k}.jpg"><b>${SP[c.k].k}</b>`
  : c.e2 != null ? `<img alt="" src="art/e${c.e}${Math.min(9, c.n + 2)}.jpg"><img class="hf" alt="" src="art/e${c.e2}${Math.min(9, c.n2 + 3)}.jpg"><b class="e${c.e}">${c.n}</b><span class="s1 e${c.e}">${EL[c.e]}</span><b class="b2 e${c.e2}">${c.n2}</b><span class="e${c.e2}">${EL[c.e2]}</span>`
  : `<img alt="" src="art/e${c.e}${c.n}.jpg"><b>${c.n}</b><span>${EL[c.e]}</span>`;
const cardCls = c => c.k !== 'el' ? `card sp ${c.k}` : c.e2 != null ? 'card du' : `card e${c.e}`;
const cardName = c => c.k !== 'el' ? `${SP[c.k].k}〈${SP[c.k].n}〉` : c.e2 != null ? `${EL[c.e]}${c.n}と${EL[c.e2]}${c.n2}` : `${EL[c.e]} ${c.n}`;
const whenText = (s, c) => { const [a, b] = CSEAT[c].split('と'); return { grow: `${a}か${b}の座が育ったとき、`, guard: `${a}か${b}の座が攻めを受け止めたとき、`, even: `${a}か${b}の座が、向かいと同じ力になったとき、` }[s.u] || KAMI[s.u].d + '、'; };
const whatText = (s, c) => s.l === 'soil' ? `${CSEAT[c]}の、低いほうの力が${RT.power(s)}増える` : SHIMO[s.l].d(RT.power(s));
const TR = ['shell', 'echo', 'rise', 'ebb', 'spin', 'cycle'], traits = f => TR.filter(t => f[t]);
const trName = (t, f) => TRAIT[t].t + (t === 'shell' ? f.shell : ''), trText = (t, f) => (t === 'shell' ? f.shell : '') + TRAIT[t].d;
const modal = (html, cls = '') => { const d = document.createElement('div'); d.className = 'ovl ' + cls; d.innerHTML = html; stage.append(d); return d; };
const sortDeck = d => d.slice().sort((a, b) => (a.k === 'el' ? a.e2 != null ? 4 : a.e : 5) - (b.k === 'el' ? b.e2 != null ? 4 : b.e : 5) || (a.n || 0) - (b.n || 0));

function setBg(name) {
  const w = stage.clientWidth > stage.clientHeight ? 'w' : 't', url = `url(art/${name}-${w}.jpg)`, L = $$('#bg i'), on = L.find(x => x.classList.contains('on'));
  if (on && on.dataset.u === url) return; const nx = L.find(x => x !== on) || L[0]; nx.style.backgroundImage = url; nx.dataset.u = url; nx.dataset.n = name; nx.classList.add('on'); on && on.classList.remove('on');
}
function layout() {
  const W = stage.clientWidth, H = stage.clientHeight; wide = W >= 820 && W > H * .95; stage.classList.toggle('wide', wide); let ch;
  if (mode === 'title') ch = wide ? Math.min((H - 90) / 3.2, (W * .46) / 3 / .714) : Math.min((H - 440) / 3.1, (W - 52) / 3 / .714);
  else if (wide) ch = (H - 66) / (3 + .92);
  else ch = Math.min((H - 262) / (3 + .80), (W - 40) / 3 / .714);
  ch = Math.max(74, Math.min(230, ch)); const cw = ch / 1.4, hw = wide ? cw * .92 : Math.min(cw * .84, (W - 50) / 5);
  for (const [k, v] of [['--ch', ch], ['--cw', cw], ['--hw', hw], ['--gap', wide ? 10 : 8]]) stage.style.setProperty(k, v.toFixed(2) + 'px');
  if (D && $('.hand', ui)) { paintHand(); if (!busy) markHand(); } const b = $('.bw .board', ui); if (b && b.offsetWidth) BD.fit(b); else BD.hide(); BD.fxFit();
  const on = $('#bg i.on'); if (on) { const w = W > H ? 'w' : 't', u = `url(art/${on.dataset.n}-${w}.jpg)`; if (on.dataset.u !== u) { on.style.backgroundImage = u; on.dataset.u = u; } }
}
let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
document.fonts && document.fonts.ready.then(() => layout());
setInterval(() => { const b = mode === 'battle' && $('.bw .board', ui); if (!b) return; const r = b.getBoundingClientRect(), t = stage.getBoundingClientRect(); if (Math.abs(r.left - t.left - BD.m.x) > .6 || Math.abs(r.top - t.top - BD.m.y) > .6) BD.fit(b); }, 250);   // 文の行数などで盤が動いても、絵を盤に合わせ直す
function screen(m, html, cls = '') { mode = m; RS.loop(null); $$('.ovl', stage).forEach(d => d.remove()); stage.className = [cls, BD.ok ? '' : 'nogl', wide ? 'wide' : ''].join(' ').trim(); ui.innerHTML = html; for (const k in C) { const c = C[k]; c.el = null; c.dx = c.dy = c.r = c.F = 0; c.s = c.a = 1; c.V = 0; } layout(); }
const boardHTML = (corner, seat, mid) => `<div class="bw"><div class="board">${BD.CPOS.map(([x, y], c) => corner(c, `style="--x:${x};--y:${y}"`)).join('')}${BD.POS.map(([x, y], e) => seat(e, `style="--x:${x};--y:${y}"`)).join('')}${mid('style="--x:1;--y:1"')}</div></div>`;
const plainBoard = (...a) => boardHTML(...a).replace('class="bw"', '');
const bind = () => { for (const k of [0, 1, 2, 3]) C[k].el = $(`.seat.s${k}`, ui); C.x.el = $('.foe', ui); BD.paintFlat(); };
const SND = ['なし', '効果だけ', 'すべて'], sndBtn = () => `<button type="button" id="snd">音：${SND[RS.level]}</button>`;
ui.addEventListener('click', e => { const b = e.target.closest('#snd'); if (b) { RS.level = (RS.level + 2) % 3; RS.wake(); store(KEY_SND, RS.level); b.textContent = `音：${SND[RS.level]}`; } });

/* ── 題 ── */
let titleRun = 0;
function slotBtn(n) {
  const g = tripOf(n), c = recOf(n), t = g && g.at ? new Date(g.at) : null, at = !g ? '' : { pro: 'はじまり', map: '世界図', fin: '空の座', end: '結末' }[g.ch] || LANDS[g.L].n;
  return `<button type="button" data-n="${n}" aria-pressed="${n === slot}"><i>記録${'一二三'[n - 1]}</i><b>${g ? at : c.clears ? '旅の支度' : '空き'}</b><span>${g ? `鎮めた国 ${g.done.length}／4${g.depth > 1 ? `<br>深さ${g.depth}` : ''}` : c.clears ? `結末 ${c.ends.length}／6` : 'はじめから'}</span>${t ? `<small>${t.getMonth() + 1}/${t.getDate()} ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}</small>` : ''}</button>`;
}
function title() {
  document.documentElement.classList.remove('playing'); RS.key(0); setBg(REC.clears ? 'utsuro-q' : 'utsuro'); const sv = tripOf(slot), my = ++titleRun, can = !!sv;
  const ls = REC.ends.length ? REC.ends : ['spark', 'soil', 'heal', 'draw'], us = ['grow', 'even', 'free', 'tune'], sk = us.map((u, i) => ({ u, l: ls[i % ls.length] }));
  let depth = Math.min(REC.depth, 5); const dp = REC.clears ? `<div class="dep"><span>旅の深さ</span>${[1, 2, 3, 4, 5].map(n => `<button type="button" data-d="${n}" ${n > REC.depth ? 'disabled' : ''} aria-pressed="${n === depth}">${n}</button>`).join('')}</div>` : '';
  screen('title', `<div class="ttl"><h1>律合わせ<small>${REC.clears ? `世界を鎮めた旅　${REC.clears}回　／　見つけた結末　${REC.ends.length}／6` : '調律師になって、混沌にのまれた四つの国をめぐる、物語のカードゲーム'}</small></h1>${boardHTML((c, s) => `<div class="cell corner has" ${s}>${ritsu(sk[c])}</div>`, (e, s) => `<div class="cell seat s${e}" ${s}><span class="n"></span><span class="k">${EL[e]}</span></div>`, s => `<div class="cell foe" ${s}><span class="hp">${REC.clears ? 0 : 36}</span></div>`)}
   <div class="low"><div class="slots" role="group" aria-label="記録の枠">${[1, 2, 3].map(slotBtn).join('')}</div>${dp}<div class="row">${can ? '<button type="button" class="btn pri" id="cont">つづきから</button>' : ''}<button type="button" class="btn ${can ? '' : 'pri'}" id="new">${can ? 'はじめから' : REC.clears ? '旅に出る' : '物語をはじめる'}</button>${can || REC.clears ? '<button type="button" class="lnk" id="del">消す</button>' : ''}${sndBtn()}</div></div></div>`, 'title');
  bind(); C.x.E = 0; C.x.L = REC.clears ? 2 : 7; C.x.A = .5;
  const show = p => p.forEach((v, e) => { BD.to(e, { L: v }, 1500, 'io'); $(`.s${e} .n`, ui).textContent = v; });
  const seq = [[6, 6, 3, 5], [4, 9, 6, 6], [6, 6, 8, 2], [9, 4, 5, 7]]; let i = 0; show(seq[0]);
  (async () => { while (my === titleRun && mode === 'title') { await new Promise(r => setTimeout(r, 3600)); if (my !== titleRun || mode !== 'title') return; show(seq[++i % 4]); } })();
  if (dp) $('.dep', ui).onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { depth = +b.dataset.d; $$('.dep button', ui).forEach(x => x.setAttribute('aria-pressed', x === b)); RS.wake(); RS.tick(); } };
  $('#new').onclick = () => { RS.wake(); if (!can) return newTrip(depth); const d = modal(`<div style="text-align:center"><h2>はじめから旅に出ますか</h2><p>記録${'一二三'[slot - 1]}の、いまの旅は消えます。別の枠を選べば、残したまま始められます。${REC.clears ? '見つけた結末は残ります。' : ''}</p><div class="row"><button type="button" class="btn pri" id="yes">はじめから</button><button type="button" class="btn" id="no">やめる</button></div></div>`); $('#yes', d).onclick = () => { d.remove(); newTrip(depth); }; $('#no', d).onclick = () => d.remove(); };
  $('.slots', ui).onclick = e => { const b = e.target.closest('button'); if (!b || +b.dataset.n === slot) return; RS.wake(); RS.tick(); useSlot(+b.dataset.n); title(); $(`.slots [data-n="${slot}"]`, ui).focus({ preventScroll: true }); };
  if ($('#del')) $('#del').onclick = () => { const d = modal(`<div style="text-align:center"><h2>記録${'一二三'[slot - 1]}を消しますか</h2><p>旅の途中も、見つけた結末も消えて、空きに戻ります。ほかの二つの記録は、そのまま残ります。</p><div class="row"><button type="button" class="btn" id="yes">消す</button><button type="button" class="btn pri" id="no">やめる</button></div></div>`); $('#yes', d).onclick = () => { drop('v2', 'rec', 'bt'); useSlot(slot); title(); }; $('#no', d).onclick = () => d.remove(); };
  if (can) $('#cont').onclick = () => { RS.wake(); G = sv; TRIP.fixIds(G.deck); const bt = load(keyOf('bt', slot)); show1(bt && bt.S && bt.key === btKey() ? bt : null); };
}

/* ── 旅 ── 章（はじまり・国・世界図・空の座・おわり）と、その中の段 */
const cur = () => stepsOf(G)[G.i], landK = () => G.ch === 'fin' || G.ch === 'end' ? 4 : G.done.length, seedOf = () => G.seed + landK() * 53;
function newTrip(depth = 1) {
  const first = !REC.clears && depth === 1; G = { v: 2, ch: 'pro', i: 0, L: 0, done: [], wild: 0, seed: Math.floor(Math.random() * 1e8), depth, first, again: !first, hp: TRIP.P.max, max: TRIP.P.max, deck: TRIP.DECK0(), ups: [], lows: [], sk: [null, null, null, null], broke: 0, st: { turn: 0, tune: 0, calm: 0, big: 0, ring: 0 } }; show1();
}
function enter(ch, L) { G.ch = ch; G.i = 0; G.wild = 0; if (L != null) G.L = L; }
function adv() {
  G.i++; if (G.i < stepsOf(G).length) return;
  if (G.ch === 'pro') G.first ? enter('land', 0) : enter('map'); else if (G.ch === 'land') { G.done.push(G.L); enter('map'); } else if (G.ch === 'fin') enter('end'); else G.i--;
}
function show1(bt) {
  titleRun++; saveTrip(); if (!bt) drop('bt'); document.documentElement.classList.add('playing'); scrollTo(0, 0); const s = cur(); setBg(s.bg); RS.key(G.ch === 'land' ? [0, -4, 3, -2][G.L] : 0);
  const nx = stepsOf(G)[G.i + 1]; if (nx && nx.bg !== s.bg) new Image().src = `art/${nx.bg}-${stage.clientWidth > stage.clientHeight ? 'w' : 't'}.jpg`;
  ({ scene, battle, pick, prep, join, fork, map, credit })[s.k](s, bt);
}
const next = () => { adv(); show1(); };
const gain = g => { if (!g) return; if (g.u && !G.ups.includes(g.u)) G.ups.push(g.u); if (g.l && !G.lows.includes(g.l)) G.lows.push(g.l); };

/* ── 物語 ── */
function scene(s) {
  const n = s.t.length, g = s.give;
  const half = s.full ? `<div class="give">${ritsu(s.full)}</div>` : g ? `<div class="give">${g.l ? `<div class="half f-${g.l}">${SHIMO[g.l].t}</div>` : ''}${g.u ? `<div class="half kami${g.l ? '' : ' nolow'}" style="font-family:'Yuji Syuku',serif">${KAMI[g.u].t}</div>` : ''}</div>` : '';
  screen('scene', `<div class="story${half ? ' hg' : ''}">${half}<div class="v">${s.t.map((t, i) => `<p style="--i:${i}">${t}</p>`).join('')}</div>${s.place ? `<div class="place">${s.place}</div>` : ''}<div class="nav"><button type="button" class="btn pri" id="nx">次へ</button><button type="button" class="lnk" id="skip">物語をとばす</button></div></div>`);
  if (s.bg.endsWith('-q') && G.ch === 'land') RS.calmChord(); else RS.page(); const t0 = performance.now(), st = $('.story', ui); let left = false;
  st.onclick = e => {
    if (left) return; if (e.target.closest('#skip')) { left = true; do { gain(cur().give); adv(); } while (cur().k === 'scene'); return show1(); }
    const v = $('.v', ui); if (!CALM && performance.now() - t0 < n * 750 - 200 && !v.classList.contains('all')) { v.classList.add('all'); return; } left = true; gain(g); next(); };
}

/* ── 札を選ぶ ── */
function pick(s) {
  RS.page(); const cs = s.s ? TRIP.SPECIAL() : TRIP.picks(landK(), s.j, seedOf(), G.deck);
  const tx = c => c.k !== 'el' ? `<strong>${SP[c.k].k}〈${SP[c.k].n}〉</strong><strong class="b">${SP[c.k].t}</strong>${SP[c.k].d}` : c.e2 != null ? `<strong>${cardName(c)}</strong>${(c.e ^ 1) === c.e2 ? '向かい合う二つの座に重なる。一手で、払う用意がととのう。' : '二つの座に重なる。同じ手数で、縦と横の両方が育つ。'}` : `<strong>${cardName(c)}</strong>一手で${c.n}育つ、大きな${EL[c.e]}の札。`;
  screen('pick', `<div class="sheet"><div><h2>${s.h}</h2><p>${s.p}</p><div class="opts">${cs.map((c, i) => `<button type="button" data-i="${i}"><span class="${cardCls(c)}">${cardIn(c)}</span>${tx(c)}</button>`).join('')}</div><div class="row"><button type="button" class="btn" id="dk">山札を見る（${G.deck.length}枚）</button>${s.s ? '' : '<button type="button" class="btn" id="no">受けとらない</button>'}</div></div></div>`, 'veil');
  let done = false; $('.opts', ui).onclick = e => { const b = e.target.closest('button'); if (!b || done) return; done = true; RS.join(); G.deck.push(cs[+b.dataset.i]); b.classList.add('got'); setTimeout(next, CALM ? 10 : 520); };
  $('#dk').onclick = deckView; if ($('#no')) $('#no').onclick = () => { if (!done) { done = true; RS.tick(); next(); } };
}
const deckGrid = (d, ok = () => true) => `<div class="deck">${sortDeck(d).map(c => `<button type="button" class="${cardCls(c)}${ok(c) ? '' : ' no'}" data-id="${c.id}" aria-label="${cardName(c)}">${cardIn(c)}</button>`).join('')}</div>`;
function deckView() { const sum = [0, 0, 0, 0]; for (const c of G.deck) if (c.k === 'el') { sum[c.e] += c.n; if (c.e2 != null) sum[c.e2] += c.n2; } const d = modal(`<div style="text-align:center"><h2>山札　${G.deck.length}枚</h2><p>力の合計　${EL.map((e, i) => `${e}${sum[i]}`).join('　')}</p>${deckGrid(G.deck)}<div class="row"><button type="button" class="btn pri" id="cl">閉じる</button></div></div>`); $('#cl', d).onclick = () => d.remove(); }

/* ── 分かれ道 ── 休む・みがく（手放す）・荒ぶる混沌に挑む、のどれか */
function fork() {
  RS.page(); const alt = (G.seed + landK()) % 2, w = TRIP.wild(G.L, landK(), seedOf(), G.depth)[0], heal = Math.min(G.max - G.hp, Math.round(G.max * .5));
  const O = [{ a: 'e19', b: '泉', h: '泉で休む', d: `器を${Math.round(G.max * .5)}癒やす。いまは${G.hp}／${G.max}${heal ? '' : '。満ちている'}。` },
    alt ? { a: 'e37', b: '放', h: '札を手放す', d: '山札から、二枚まで外す。残した札が、手に来やすくなる。' } : { a: 'e29', b: '磨', h: '札をみがく', d: '元素の札を二枚、力を1ずつ上げる。' },
    { a: 'x' + w.e, b: w.hp, h: '荒ぶる混沌に挑む', d: `${EL[w.e]}の攻め${w.atk}、${traits(w).map(t => trName(t, w)).join('・')}。鎮めれば、光・闇・無垢から一枚。` }];
  screen('fork', `<div class="sheet"><div><h2>道が、分かれている</h2><p>主のところへ行く前に、ひとつだけ寄り道できます。</p><div class="opts fk">${O.map((o, i) => `<button type="button" data-i="${i}"><span class="card sp i${i}"><img alt="" src="art/${o.a}.jpg"><b>${o.b}</b></span><strong>${o.h}</strong>${o.d}</button>`).join('')}</div></div></div>`, 'veil');
  let done = false; $('.opts', ui).onclick = e => { const b = e.target.closest('button'); if (!b || done) return; const i = +b.dataset.i; RS.wake();
    if (i === 1) return deckPick(alt); done = true; b.classList.add('got'); if (i === 0) { G.hp = Math.min(G.max, G.hp + Math.round(G.max * .5)); RS.heal(); } else { G.wild = 1; RS.lunge(); } setTimeout(next, CALM ? 10 : 560); };
}
function deckPick(drop) {
  const ok = drop ? () => true : TRIP.canPolish, pk = new Set(), d = modal(`<div style="text-align:center"><h2>${drop ? '手放す札を、二枚まで' : 'みがく札を、二枚'}</h2><p>${drop ? '外した札は、もう戻りません。' : '選んだ札の力が、1ずつ上がります。'}</p>${deckGrid(G.deck, ok)}<div class="row"><button type="button" class="btn pri" id="ok" disabled>${drop ? '手放す' : 'みがく'}</button><button type="button" class="btn" id="no">道にもどる</button></div></div>`);
  $('.deck', d).onclick = e => { const b = e.target.closest('.card'); if (!b) return; const id = +b.dataset.id; if (!ok(G.deck.find(c => c.id === id))) return; if (pk.has(id)) pk.delete(id); else { if (pk.size >= 2) pk.delete([...pk][0]); pk.add(id); } $$('.card', d).forEach(x => x.classList.toggle('sel', pk.has(+x.dataset.id))); $('#ok', d).disabled = !pk.size; RS.tick(); };
  $('#no', d).onclick = () => d.remove(); $('#ok', d).onclick = () => { if (drop) G.deck = G.deck.filter(c => !pk.has(c.id)); else G.deck.filter(c => pk.has(c.id)).forEach(TRIP.polish); RS.join(); d.remove(); next(); };
}

/* ── 句を合わせる（はじめの一度だけ） ── */
function join(s) {
  const f = { u: 'grow', l: 'spark' };
  screen('join', `<div class="sheet"><div><h2>${s.h}</h2><p>${s.p}</p><div class="joinbox"><div class="half kami" style="font-family:'Yuji Syuku',serif">${KAMI[f.u].t}</div><div class="half shimoh f-${f.l}">${SHIMO[f.l].t}</div></div><div class="row"><button type="button" class="btn pri" id="jn">句を合わせる</button></div></div></div>`, 'veil'); RS.page();
  const box = $('.joinbox', ui), a = $('.kami', box), b = $('.shimoh', box); let joined = false;
  const go = async () => { if (joined) return; joined = true; b.style.transition = ''; const gap = a.getBoundingClientRect().left - b.getBoundingClientRect().right + (parseFloat(b.dataset.dx) || 0); b.style.transform = `translateX(${gap / 2}px)`; a.style.transform = `translateX(${-gap / 2}px)`; await wait(330); RS.join(); const r = box.getBoundingClientRect(), t = stage.getBoundingClientRect(), x = r.left + r.width / 2 - t.left, y = r.top + r.height / 2 - t.top; BD.burst(x, y, 46, [4, 0], 380); BD.ring(x, y, 190); box.innerHTML = ritsu(f); $('#jn').style.visibility = 'hidden'; $('h2', ui).textContent = `${KAMI[f.u].t}${SHIMO[f.l].t}`; $('p', ui).textContent = `${KAMI[f.u].d}、${SHIMO[f.l].d(RT.power(f))}。`; await wait(1900); if (mode === 'join') next(); };
  $('#jn').onclick = () => { RS.wake(); go(); };
  box.onpointerdown = e => { if (joined || !e.target.closest('.half')) return; const x0 = e.clientX; b.style.transition = 'none'; const mv = ev => { const d = Math.max(-30, Math.min(54, ev.clientX - x0)); b.dataset.dx = d; b.style.transform = `translateX(${d}px)`; if (d > 40) { up(); go(); } }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!joined) { b.style.transition = ''; b.style.transform = ''; b.dataset.dx = 0; } }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); };
}

/* ── 支度 ── 次の混沌を見て、律を組む。上の句と下の句はどれとでも合い、四隅のどこにでも置ける */
const foesOf = b => b === 'fin' ? TRIP.finale(G.depth) : b === 'wild' ? TRIP.wild(G.L, landK(), seedOf(), G.depth) : TRIP.foes(G.L, landK(), b, seedOf(), G.depth, G.first && G.L === 0);
const titleOf = b => b === 'fin' ? '空の座' : b === 'wild' ? '荒ぶる混沌' : b === 2 ? LORD[G.L].name : LANDS[G.L].b[b];
function prep(s) {
  RS.page(1); const F = foesOf(s.b), fin = s.b === 'fin', slot = [0, 1, 2, 3].map(c => G.sk[c] ? { ...G.sk[c] } : { u: null, l: null });
  const at = (k, v) => slot.findIndex(x => x[k] === v), whole = c => slot[c].u && slot[c].l, unU = () => G.ups.filter(u => at('u', u) < 0), unL = () => G.lows.filter(l => at('l', l) < 0);
  let sel = null, hold = null;                                       // sel：選んだ隅（数）か、選んだ句（{k,v}）。hold：はじめての律
  if (s.hold && !slot.some(x => x.u)) hold = { u: 'grow', l: 'spark' };
  else for (const c of [0, 3, 1, 2]) { const u = unU()[0], l = unL()[0]; if (!slot[c].u && !slot[c].l && u && l) { slot[c] = { u, l }; sel = c; } }
  const uniq = [...new Set(F.flatMap(f => traits(f).map(t => trName(t, f))))], trs = uniq.map(n => { const f = F.find(f => traits(f).some(t => trName(t, f) === n)), t = traits(f).find(t => trName(t, f) === n); return `<li><b>${n}</b>${trText(t, f)}</li>`; }).join('');
  screen('prep', `<div class="sheet prep"><div><div class="pf"><h2>${titleOf(s.b)}</h2><div class="fs">${F.map(f => `<div class="q${f.lord ? ' lord' : ''}" style="background-image:url(art/x${f.e}.jpg)"><em>${f.name}</em>${f.hp}<small>${EL[f.e]} ${f.atk}</small></div>`).join('')}</div>${trs ? `<ul class="trs">${trs}</ul>` : ''}</div>
    <div class="weave"></div><div class="px"><div class="desc" aria-live="polite"></div><div class="trays"><div class="tray" data-k="u"></div><div class="tray" data-k="l"></div></div><div class="row"><button type="button" class="btn" id="dk">山札（${G.deck.length}）</button><button type="button" class="btn pri" id="ok">挑む</button></div></div></div></div>`, 'veil');
  const cell = c => { const x = slot[c]; return whole(c) ? ritsu(x) : x.u || x.l ? `<span class="hb ${x.u ? 'r' : 'l'}"><i class="${x.u ? 'kami' : 'f-' + x.l}">${x.u ? KAMI[x.u].t : SHIMO[x.l].t}</i></span>` : CORNER[c]; };
  const draw = () => {
    $('.weave', ui).innerHTML = plainBoard((c, st) => `<div class="cell corner ${slot[c].u || slot[c].l ? 'has' : ''} ${hold || (sel && typeof sel === 'object') || (typeof sel === 'number' && sel !== c) ? 'tg' : ''} ${sel === c ? 'pick' : ''}" data-c="${c}" role="button" tabindex="0" aria-label="${CORNER[c]}の隅" ${st}>${cell(c)}</div>`, (e, st) => `<div class="cell mini m${e}" style="${st.slice(7, -1)};background-image:url(art/e${e}5.jpg)">${EL[e]}</div>`, st => `<div class="cell mini" style="${st.slice(7, -1)};background-image:url(art/x${F[F.length - 1].e}.jpg)"></div>`);
    for (const k of ['u', 'l']) { const A = k === 'u' ? G.ups : G.lows, W = k === 'u' ? KAMI : SHIMO; $(`.tray[data-k=${k}]`, ui).innerHTML = hold ? '' : A.map(v => { const c = at(k, v); return `<button type="button" data-v="${v}" class="strip ${k === 'u' ? 'kami' : 'f-' + v} ${c >= 0 ? 'used' : ''}" aria-pressed="${!!(sel && sel.k === k && sel.v === v)}"><span>${W[v].t}</span><small>${c >= 0 ? CORNER[c] : ''}</small></button>`; }).join(''); }
    const c = typeof sel === 'number' ? sel : null, lack = fin && !(at('u', 'tune') >= 0 && whole(at('u', 'tune')));
    $('.desc', ui).innerHTML = hold ? `<b>${KAMI[hold.u].t}${SHIMO[hold.l].t}</b><br>四隅のどこかを押して、律を置きます。律は、となり合う二つの座を聴いています。`
      : sel && sel.k === 'u' ? `<b>${KAMI[sel.v].t}</b>${KAMI[sel.v].d}。力 ×${RT.UP[sel.v]}<br>置く隅を押します。` : sel && sel.k === 'l' ? `<b>${SHIMO[sel.v].t}</b>${SHIMO[sel.v].d(RT.LOW[sel.v])}<br>置く隅を押します。`
      : lack ? '<b>調律すれば、</b>師の最後の札に、続きの句を合わせます。<br>ここで選んだ句が、世界のその後になります。'
      : c != null && whole(c) ? `<b>${CORNER[c]}の隅</b>${whenText(slot[c], c)}<br>${whatText(slot[c], c)}。` : c != null ? `<b>${CORNER[c]}の隅</b>${CSEAT[c]}のとなり。<br>句を押すと、ここに入ります。` : G.ups.length > 1 || G.lows.length > 1 ? '隅を押してから句を押すと、入れ替わります。<br>隅から隅へも動かせます。' : '律を押すと、働きが読めます。';
    $('#ok').disabled = !!hold || lack; $('#ok').textContent = lack ? '句を合わせる' : '挑む';
  };
  const put = (c, k, v) => { const o = at(k, v); if (o === c) return; if (o >= 0) slot[o][k] = slot[c][k]; slot[c][k] = v; RS.corner(c); if (whole(c)) RS.tick(); };
  const tapC = c => { RS.wake(); if (hold) { slot[c] = hold; hold = null; sel = c; RS.join(); return draw(); } if (sel && typeof sel === 'object') { put(c, sel.k, sel.v); sel = c; return draw(); }
    if (typeof sel === 'number' && sel !== c) { if (slot[sel].u || slot[sel].l || slot[c].u || slot[c].l) { [slot[sel], slot[c]] = [slot[c], slot[sel]]; } sel = c; RS.corner(c); return draw(); } sel = sel === c ? null : c; RS.corner(c); draw(); };
  const tapS = (k, v) => { RS.wake(); if (typeof sel === 'number') { put(sel, k, v); return draw(); } sel = sel && sel.k === k && sel.v === v ? null : { k, v }; RS.tick(); draw(); };
  $('.weave', ui).onclick = e => { const k = e.target.closest('.corner'); if (k) tapC(+k.dataset.c); };
  $('.weave', ui).onkeydown = e => { const k = e.target.closest('.corner'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tapC(+k.dataset.c); } };
  let moved = false; $('.px', ui).onclick = e => { const b = e.target.closest('.strip'); if (b && !moved) tapS(b.parentNode.dataset.k, b.dataset.v); moved = false; };
  // マウスなら、句をつまんで隅まで運べる
  $('.px', ui).onpointerdown = e => { const b = e.target.closest('.strip'); moved = false; if (!b || e.pointerType !== 'mouse') return; const k = b.parentNode.dataset.k, v = b.dataset.v, x0 = e.clientX, y0 = e.clientY; let g = null;
    const mv = ev => { if (!g && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 7) { g = b.cloneNode(true); g.className += ' fly'; stage.append(g); } if (g) { const t = stage.getBoundingClientRect(); g.style.transform = `translate(${ev.clientX - t.left - 22}px,${ev.clientY - t.top - 50}px)`; const o = document.elementFromPoint(ev.clientX, ev.clientY), c = o && o.closest('.weave .corner'); $$('.weave .corner', ui).forEach(x => x.classList.toggle('over', x === c)); } },
      up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!g) return; g.remove(); moved = true; const o = document.elementFromPoint(ev.clientX, ev.clientY), c = o && o.closest('.weave .corner'); if (c) { put(+c.dataset.c, k, v); sel = +c.dataset.c; } draw(); setTimeout(() => moved = false, 0); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); };
  $('#dk').onclick = deckView; $('#ok').onclick = () => { G.sk = slot.map((x, c) => whole(c) ? { ...x } : null); if (fin) G.last = slot[at('u', 'tune')].l; next(); }; draw();
}

/* ── 戦い ── */
let S = null, D = null, B = null, busy = false, hist = [], sel = null, tip = null, tut = -1, warn = false;
const TUT = [
  { t: '手札の「火 2」を、上の火の座へ。押しても、運んでもかまいません', ok: a => a.k === 'play' && a.c.e === 0 && a.c.n === 2, card: c => c.e === 0 && c.n === 2 },
  { t: '向かいの水も育てます。「水 2」を、下の座へ', ok: a => a.k === 'play' && a.c.e === 1 && a.c.n === 2, card: c => c.e === 1 && c.n === 2 },
  { t: 'まんなかを、上から下へ指で払います。火2×水2で、4 鎮まります', ok: a => a.k === 'free' && a.a === 0, sweep: 0 },
];
const KT = ['縦', '横'];
function battle(st, bt) {
  const b1 = G.first && G.L === 0 && st.b === 0 && G.ch === 'land'; D = null; B = { key: b1 ? 'b1' : '', b: st.b, title: titleOf(st.b), foes: foesOf(st.b), fixed: b1, tut: b1, lord: st.b === 2 || st.b === 'fin', done: st.b === 'fin' ? '世界の音が、合った' : st.b === 'wild' ? '荒ぶる混沌が、しずまった' : LANDS[G.L].done[st.b] }; S = RT.start({ deck: G.deck, foes: B.foes, skills: G.sk, hp: G.hp, maxHp: G.max, fixed: B.fixed }); hist = []; sel = null; tip = null; warn = false; busy = true; tut = B.tut ? 0 : -1; if (bt) { S = { ...bt.S, rnd: Math.random }; tut = bt.tut; }
  screen('battle', `<div class="bt"><div class="top"><div class="tools">${sndBtn()}<button type="button" id="help">あそびかた</button></div><div class="vessel"><span>器</span><b id="hp"></b><em id="hpd"></em><u><i></i><s></s></u></div><div class="queue"><span>次<i>の混沌</i></span><div class="qs"></div></div></div>
   <div class="say" role="status"></div>
   ${boardHTML((c, s) => `<div class="cell corner ${S.sk[c] ? 'has' : ''}" data-c="${c}" ${s}>${S.sk[c] ? ritsu(S.sk[c]) : CORNER[c]}</div>`, (e, s) => `<div class="cell seat s${e}" data-e="${e}" ${s}><span class="n">0</span><span class="k">${EL[e]}</span><span class="t"></span><em class="pv"></em></div>`, s => `<div class="cell foe" ${s}><span class="nm"></span><span class="tr"></span><span class="hp"></span><span class="lb">乱れ</span></div><div class="atk off"></div>`)}
   <div class="sweep"><button type="button" data-a="0"></button><button type="button" data-a="1"></button></div><div class="hand"></div>
   <div class="acts"><button type="button" class="btn" id="undo">一手戻す</button><div class="plays"></div><button type="button" class="btn" id="end">手番を終える</button></div></div>`, 'fight');
  bind(); D = { p: [0, 0, 0, 0], hand: [], q: S.q.slice(), fresh: false }; for (const k of [0, 1, 2, 3]) C[k].L = 0;
  hands(); setFoe(S.q[0], true); paint(); RS.turn();
  (async () => { big(B.title, true); await wait(900); if (!bt) { const F = []; RT.beginTurn(S, F); await run(F); } if (mode !== 'battle') return; busy = false; trTip(); paint(); RS.loop(() => mode === 'battle' && S && !S.over ? D.p : null); })();
}
function big(t, small) { const d = document.createElement('div'); d.className = 'big' + (small ? ' s' : ''); d.textContent = t; stage.append(d); setTimeout(() => d.remove(), small ? 1000 : 1500); }
function pop(x, y, t, col) { const d = document.createElement('div'); d.className = 'pop'; d.textContent = t; d.style.cssText = `left:${x}px;top:${y}px;${col || ''}`; stage.append(d); setTimeout(() => d.remove(), 1000); }
// 調律で戻るもの。はじめの二回は次の混沌が来る前に書き出し、そのあとは光らせるだけ
async function again() {
  const n = REC.seen.back || 0; for (const q of ['.plays', '.sweep']) { const e = $(q, ui); if (e) { e.classList.add('back'); setTimeout(() => e.classList.remove('back'), 1300); } }
  if (n >= 2) return pop(mid()[0], mid()[1] + BD.m.ch * .9, 'もう一手番', 'font-size:22px'); REC.seen.back = n + 1; saveRec();
  const d = document.createElement('div'); d.className = 'again'; d.innerHTML = `<b>もう一手番</b>${[['手札', '5枚に戻る'], ['手数', `${S.base}に戻る`], ['払い', '縦も横も、また使える'], S.sk.some(Boolean) && ['律', 'また鳴らせる']].filter(Boolean).map(([a, b], i) => `<span style="--i:${i}"><i>${a}</i>${b}</span>`).join('')}`;
  const [x, y] = mid(); d.style.left = x + 'px'; d.style.top = y + 'px'; stage.append(d); await wait(1900); d.remove();
}
function setTip(key, t) { if (REC.seen[key]) return false; REC.seen[key] = 1; saveRec(); tip = t; return true; }
function trTip() { const f = RT.foe(S); if (f) for (const t of traits(f)) if (setTip('tr_' + t, `〈${trName(t, f)}〉${trText(t, f)}`)) return; }
function setFoe(f, first) { if (!f) return; const x = $('.foe', ui); $('.nm', x).textContent = f.name; $('.hp', x).textContent = f.hp; $('.lb', x).textContent = `${EL[f.e]}の乱れ`; $('.tr', x).innerHTML = traits(f).map(t => `<span>${trName(t, f)}</span>`).join('<i>・</i>'); x.classList.toggle('lord', !!f.lord); C.x.E = f.e; C.x.A = f.lord ? .9 : .45; C.x.a = 1; D.f = f; if (first) C.x.L = lvOf(f); BD.paintFlat(); }
const lvOf = f => 2 + 6.4 * Math.max(0, f.hp) / f.hp0;
const num = (e, v) => { const n = $(`.s${e} .n`, ui); n.textContent = v; n.classList.toggle('z', v === 0); $(`.s${e} .t`, ui).textContent = TIER[RT.tier(v)]; D.p[e] = v; };
function paintHand() {
  const h = $('.hand', ui), n = D.hand.length, w0 = parseFloat(stage.style.getPropertyValue('--hw')), w1 = ((wide ? w0 * 5 + 36 : stage.clientWidth - 24) - (n - 1) * (wide ? 9 : 6)) / n; h.style.setProperty('--hw', Math.min(w0, w1).toFixed(1) + 'px'); h.style.minHeight = w0 * 1.4 + 'px'; h.innerHTML = D.hand.map((c, i) => `<button type="button" class="${cardCls(c)}" data-id="${c.id}" aria-label="${cardName(c)}">${cardIn(c)}</button>`).join('');
}
function markHand() { const T = TUT[tut]; $$('.hand .card', ui).forEach(b => { const c = D.hand.find(c => c.id === +b.dataset.id); b.classList.toggle('no', !!(S.plays <= 0 || (c.k !== 'el' && ![0, 1, 2, 3].some(t => RT.canPlay(S, c, t))) || (T && !(T.card && T.card(c))))); b.classList.toggle('hl', !!(T && T.card && T.card(c))); b.classList.toggle('sel', sel === c.id); }); }
const corners = () => { for (let c = 0; c < 4; c++) { const x = $(`.corner[data-c="${c}"]`, ui), k = S.sk[c] ? S.sk[c].u + S.sk[c].l : ''; if ((x.dataset.k ?? '-') !== k) { x.dataset.k = k; x.innerHTML = S.sk[c] ? ritsu(S.sk[c]) : CORNER[c]; x.classList.toggle('has', !!S.sk[c]); } } };
// 払うとどうなるか：clink はね返される／fit ぴったり0／echo 余りが戻る／kill 鎮まる
const fate = (n, f = RT.foe(S)) => !f || !n ? '' : f.shell && n < f.shell ? 'clink' : n === f.hp ? 'fit' : n < f.hp ? '' : f.echo ? 'echo' : 'kill';
// いまの局面をそのまま画面に写す
function paint() {
  if (mode !== 'battle') return; const f = RT.foe(S);
  const ids = D.hand.map(c => c.id).join(); D.hand = S.hand.slice(); if (ids !== D.hand.map(c => c.id).join() || !$('.hand .card', ui)) paintHand(); markHand();
  for (const e of [0, 1, 2, 3]) { num(e, S.p[e]); if (Math.abs(C[e].L - S.p[e]) > .01) BD.to(e, { L: S.p[e] }, 250); C[e].V = S.veil[e]; }
  for (let c = 0; c < 4; c++) $(`.corner[data-c="${c}"]`, ui).classList.toggle('done', !!S.rung[c]);
  if (f) { $('.foe .hp', ui).textContent = f.hp; C.x.L = lvOf(f); }
  $('.qs', ui).innerHTML = S.q.slice(1, 4).map(q => `<div class="q${q.lord ? ' lord' : ''}" style="background-image:url(art/x${q.e}.jpg)" title="${q.name}">${q.hp}<small>${EL[q.e]} ${q.atk}</small>${traits(q).length ? '<i></i>' : ''}</div>`).join('') || '<span>これで最後</span>';
  corners(); atkPill(); preview(null);
  $('.plays', ui).innerHTML = `手数 ${Array.from({ length: Math.max(S.base, S.plays) }, (_, i) => `<i class="${i < S.plays ? '' : 'u'}"></i>`).join('')}`;
  $('#undo').disabled = !hist.length || busy; if (!busy && !S.over) saveBt();
  say();
}
const LEFT = [[0, -1, 'up'], [0, 1, 'down'], [-1, 0, 'left'], [1, 0, 'right']];
function atkPill() {
  const f = RT.foe(S), a = $('.atk', ui), off = !f || S.fresh || S.hush || f.atk <= 0 || S.over; a.classList.toggle('off', !!off); if (off) return;
  const o = f.e ^ 1, [dx, dy, d] = LEFT[o], m = BD.m; a.style.left = m.cw * 1.5 + m.gap + dx * (m.cw + m.gap) / 2 + 'px'; a.style.top = m.ch * 1.5 + m.gap + (dy ? dy * (m.ch + m.gap) / 2 + (dy < 0 ? -12 : 6) : m.ch * .27) + 'px'; a.innerHTML = `攻め ${EL[f.e]}${f.atk}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${ic[d]}"/></svg>`;
}
// 札を使うとどうなるかを、重ねる前に見せる（i：手札の id、t：座）
function preview(id, t = 0) {
  let P = S; const i = S.hand.findIndex(c => c.id === id), c = S.hand[i];
  if (c && RT.canPlay(S, c, t)) { P = RT.copy(S); P.sim = true; P.sk = [null, null, null, null]; RT.play(P, i, t); }
  for (const e of [0, 1, 2, 3]) { const pv = $(`.s${e} .pv`, ui), ch = P !== S && P.p[e] !== S.p[e]; pv.textContent = ch ? `→ ${P.p[e]}` : ''; pv.className = 'pv'; }
  const f = RT.foe(S);
  for (const a of [0, 1]) { const b = $(`.sweep [data-a="${a}"]`, ui), x = P.p[a * 2], y = P.p[a * 2 + 1], n = x * y, can = RT.canFree(P, a), w = can ? fate(n, f) : ''; b.innerHTML = S.used[a] ? `<span>${KT[a]}は払った</span>` : `<span>${w === 'clink' ? 'はね返される' : w === 'echo' ? `${n - f.hp} 戻る` : `${KT[a]}に払う`}</span><b>${x || y ? `${x}×${y}＝${n}` : `${EL[a * 2]}×${EL[a * 2 + 1]}`}</b>`; b.className = !can || w === 'clink' ? 'off' : w === 'echo' ? '' : w; }
  // 手番を終えたときの傷
  const Q = RT.copy(P); Q.sim = true; RT.endTurn(Q); const dmg = S.hp - Q.hp; $('#hpd').textContent = !S.over && dmg > 0 ? `−${dmg}` : ''; const s = $('.vessel s', ui), k = Math.max(0, S.hp) / S.max, k2 = Math.max(0, Q.hp) / S.max; s.style.transform = `translateX(${k2 * 100}%) scaleX(${dmg > 0 ? k - k2 : 0})`;
  $('#hp').textContent = Math.max(0, S.hp); $('.vessel i', ui).style.transform = `scaleX(${k})`;
  if (!c && f && !S.over) for (const o of [0, 1, 2, 3]) if (Q.p[o] !== S.p[o]) { const pv = $(`.s${o} .pv`, ui); pv.textContent = `→ ${Q.p[o]}`; pv.className = 'pv dn'; }
  const any = [0, 1].some(a => RT.canFree(S, a)); $('#end').classList.toggle('go', !busy && (S.plays <= 0 || !S.hand.length) && !any && tut < 0); $('#end').textContent = warn ? '器が砕けます。終える' : '手番を終える';
}
function say(t, isTip) {
  const el = $('.say', ui); if (!el) return; if (t == null) {
    const f = RT.foe(S); if (S.over || busy) t = '';
    else if (tut >= 0) { t = TUT[tut].t; isTip = true; }
    else if (tip) { t = tip; isTip = true; }
    else if (sel != null) t = `${cardName(S.hand.find(c => c.id === sel))}を重ねる座を選ぶ`;
    else { const ft = a => RT.canFree(S, a) ? fate(S.p[a * 2] * S.p[a * 2 + 1]) : '', fit = [0, 1].find(a => ft(a) === 'fit'), kill = [0, 1].find(a => ft(a) === 'kill');
      t = fit != null ? `${KT[fit]}に払えば、ぴったり0で〈調律〉。もう一手番` : S.plays <= 0 ? ([0, 1].some(a => RT.canFree(S, a)) ? '手数を使いきった。払うか、手番を終える' : '手番を終える') : kill != null ? `${KT[kill]}に払えば鎮まる。ぴったりなら、もう一手番` : S.fresh ? 'いま現れた混沌は、この手番は攻めてこない' : `手札を重ねて座を育て、まんなかを払う`; }
  }
  el.textContent = t; el.classList.toggle('tip', !!isTip);
}
const seatAt = e => BD.at(e), mid = () => BD.at('x');
function toStage(r) { const s = stage.getBoundingClientRect(); return [r.left - s.left, r.top - s.top]; }

// 出来事を順に見せる
async function run(F, from) {
  for (let i = 0; i < F.length; i++) {
    const v = F[i]; if (mode !== 'battle') return;
    switch (v.ev) {
      case 'draw': { D.hand.push(v.c); paintHand(); RS.draw(); const b = $('.hand .card:last-child', ui); if (!CALM) b.animate([{ transform: 'translateY(60px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' }); await wait(75); break; }
      case 'play': { D.hand = D.hand.filter(c => c.id !== v.c.id); paintHand(); $$('.pv', ui).forEach(p => p.textContent = ''); const k = v.c.k === 'el' ? v.c.e : v.c.k === 'dark' ? 'x' : v.t; await fly(v.c, from, k); if (v.c.e2 != null) { const a = seatAt(v.c.e), b = seatAt(v.c.e2); BD.beam(a[0], a[1], b[0], b[1], v.c.e2); } break; }
      case 'grow': { const [x, y] = seatAt(v.e); num(v.e, v.b); RS.seat(v.e, v.b); BD.burst(x, y + BD.m.ch * (.5 - v.b / 9), 10 + v.b * 2, v.e, 170); BD.to(v.e, { L: v.b }, 420); C[v.e].F = .55; BD.to(v.e, { F: 0 }, 420); if (v.b === 9 && v.a < 9) { BD.ring(x, y, BD.m.ch * .9, 4); pop(x, y, '真理'); } await BD.to(v.e, { s: 1.06 }, 90); await BD.to(v.e, { s: 1 }, 150); break; }
      case 'shrink': num(v.e, v.b); BD.to(v.e, { L: v.b }, 360, 'io'); break;
      case 'veil': C[v.e].V = 0; RS.veil(); await BD.to(v.e, { V: 1 }, 380); break;
      case 'kept': { const [x, y] = seatAt(v.e); BD.to(v.e, { V: 0 }, 420); BD.ring(x, y, BD.m.ch * .7); pop(x, y, '守られた'); RS.veil(); await wait(260); break; }
      case 'free': await sweepShow(v); break;
      case 'hit': { const [x, y] = mid(); const el = $('.foe .hp', ui); if (v.src === 'spark') { BD.burst(x, y, 20, 0, 300); } pop(x + BD.m.cw * .05, y - BD.m.ch * .30, `−${v.n}`); const L0 = C.x.L, L1 = v.left > 0 ? lvOf({ hp: v.left, hp0: D.f.hp0 }) : .6; shake(C.x, 7); await BD.tween(Math.min(460, 160 + v.n * 9), t => { el.textContent = Math.max(0, Math.round(v.a + (Math.max(0, v.left) - v.a) * t)); C.x.L = L0 + (L1 - L0) * t; }); break; }
      case 'clink': RS.clink(); pop(...mid(), 'はね返された'); shake(C.x, 6); await wait(400); break;
      case 'tune': { const [x, y] = mid(); G.st.tune++; RS.tune(); big('調律'); BD.to('x', { F: 1 }, 200); for (let k = 0; k < 4; k++) { const p = seatAt(k); BD.beam(p[0], p[1], x, y, 4, .5); } await wait(200); for (let k = 0; k < 3; k++) BD.ring(x, y, BD.m.ch * (1.2 + k * .7), 4, 1.1 + k * .2, 5); BD.burst(x, y, 90, [0, 1, 2, 3, 4], 620, { life: 1.1 }); for (const k of [0, 1, 2, 3]) { C[k].F = .5; BD.to(k, { F: 0 }, 900); } await BD.to('x', { s: 0 }, 420, 'in'); await wait(560); D.q.shift(); break; }
      case 'calm': { const [x, y] = mid(); RS.calm(); BD.burst(x, y, 44, [4, D.f.e], 360); BD.ring(x, y, BD.m.ch); pop(x, y, v.over ? `鎮めた（${v.over} 余り）` : '鎮めた', 'font-size:24px'); await BD.to('x', { s: 0, r: .5 }, 380, 'in'); C.x.r = 0; await wait(260); D.q.shift(); break; }
      case 'next': { setFoe(v.f); C.x.F = 0; C.x.L = 0; $('.qs', ui).firstElementChild?.remove(); $('.atk', ui).classList.add('off'); await BD.to('x', { s: 1, L: lvOf(v.f) }, 460, 'back'); trTip(); break; }
      case 'again': setTip('tune', 'ぴったり0にすると〈調律〉。攻められる前に、もう一手番まるごと動ける'); await again(); D.again = true; break;
      case 'ring': { const c = $(`.corner[data-c="${v.c}"]`, ui), s = S.sk[v.c], [x, y] = BD.corner(v.c), m = mid(); c.classList.add('ring'); RS.corner(v.c); say(`${KAMI[s.u].t}${SHIMO[s.l].t}`); setTip('ring', '律が鳴った。律はそれぞれ、一手番に一度。調律すると、また鳴らせる'); await wait(170); if (s.l === 'spark' || s.l === 'dusk') BD.beam(x, y, m[0], m[1], 0); await wait(210); setTimeout(() => { c.classList.remove('ring'); c.classList.add('done'); }, CALM ? 0 : 260); break; }
      case 'heal': if (v.n > 0) { RS.heal(); pop(...vesselAt(), `＋${v.n}`); } setHp(v.hp); await wait(160); break;
      case 'wane': pop(mid()[0], mid()[1] + BD.m.ch * .3, `攻め −${v.a - v.b}`, 'font-size:22px'); await wait(200); break;
      case 'plays': await wait(120); break;
      case 'hush': { const [x, y] = mid(); RS.dark(); $('.atk', ui).classList.add('off'); pop(x, y, '呑んだ'); BD.beam(x, y, ...seatAt(v.e), v.e); await BD.to('x', { s: .9 }, 160); await BD.to('x', { s: 1 }, 200); break; }
      case 'attack': { RS.lunge(); const [dx, dy] = LEFT[v.o], m = BD.m; say(`${D.f.name}の攻め　${EL[v.e]}${v.n}`); await BD.to('x', { dx: -dx * 12, dy: -dy * 12, s: 1.06 }, 210); await BD.to('x', { dx: dx * m.cw * .55, dy: dy * m.ch * .55, s: 1.04 }, 130, 'in'); const [x, y] = seatAt(v.o); BD.burst(x - dx * m.cw * .4, y - dy * m.ch * .4, 26, v.e, 330); BD.to('x', { dx: 0, dy: 0, s: 1 }, 320); break; }
      case 'guard': { const [x, y] = seatAt(v.e); RS.guard(); C[v.e].F = .5; BD.to(v.e, { F: 0 }, 300); if (!v.kept) pop(x, y + BD.m.ch * .2, `${v.d} 受けた`, 'font-size:22px'); shake(C[v.e], 5); await wait(240); break; }
      case 'hurt': RS.hurt(); setHp(v.hp); pop(...vesselAt(), `−${v.n}`); if (!CALM) $('.bt', ui).animate([{ transform: 'none' }, { transform: 'translate(-9px,4px)' }, { transform: 'translate(8px,-4px)' }, { transform: 'translate(-5px,2px)' }, { transform: 'none' }], { duration: 340 }); await wait(420); break;
      case 'rise': pop(mid()[0], mid()[1] + BD.m.ch * .3, `攻め ＋${v.n}`, 'font-size:22px'); await wait(260); break;
      case 'echo': { const [x, y] = mid(); RS.clink(); pop(x, y + BD.m.ch * .2, `こだま　${v.hp} 戻る`, 'font-size:24px'); BD.ring(x, y, BD.m.ch * .9); await BD.tween(260, t => { $('.foe .hp', ui).textContent = Math.round(v.hp * t); }); BD.to('x', { L: lvOf({ hp: v.hp, hp0: D.f.hp0 }) }, 260); await wait(240); break; }
      case 'ebb': { RS.ebb(); for (const e of v.es) { const [x, y] = seatAt(e), [mx, my] = mid(); BD.beam(x, y, mx, my, e, .5); } say('潮が引く'); await wait(320); break; }
      case 'spin': { RS.rush(0, 1); say('四隅の律が、ひとつ隣へ回る'); const m = BD.m, W = (m.cw + m.gap) * 2, H = (m.ch + m.gap) * 2, mv = [[W, 0], [0, H], [0, -H], [-W, 0]]; if (!CALM) await Promise.all([0, 1, 2, 3].map(c => $(`.corner[data-c="${c}"]`, ui).animate([{ transform: 'none' }, { transform: `translate(${mv[c][0]}px,${mv[c][1]}px)` }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)' }).finished.catch(() => { }))); corners(); break; }
      case 'cycle': { const [x, y] = mid(); C.x.E = v.e; BD.paintFlat(); $('.foe .lb', ui).textContent = `${EL[v.e]}の乱れ`; BD.ring(x, y, BD.m.ch * .8, v.e); pop(x, y + BD.m.ch * .3, `${EL[v.e]}に移ろう`, 'font-size:22px'); RS.turn(); await wait(360); break; }
      case 'win': case 'lose': await wait(200); break;
    }
  }
}
const vesselAt = () => { const r = $('.vessel b', ui).getBoundingClientRect(), [x, y] = toStage(r); return [x + r.width / 2, y + r.height + 14]; };
function setHp(h) { $('#hp').textContent = h; $('.vessel i', ui).style.transform = `scaleX(${h / S.max})`; $('.vessel s', ui).style.transform = 'scaleX(0)'; $('#hpd').textContent = ''; }
const shake = (c, a) => BD.tween(300, t => { c.dx = Math.sin(t * 24) * a * (1 - t); if (t === 1) c.dx = 0; }, 'lin');
async function fly(c, from, k) {
  const g = document.createElement('div'); g.className = `${cardCls(c)} ghost`; g.innerHTML = cardIn(c); stage.append(g); const w = g.offsetWidth, h = g.offsetHeight, f = from || [stage.clientWidth / 2 - w / 2, stage.clientHeight - h], [x, y] = k === 'x' ? mid() : seatAt(k), s = BD.m.cw / w;
  if (!CALM) await g.animate([{ transform: `translate(${f[0]}px,${f[1]}px)` }, { transform: `translate(${x - w / 2}px,${y - h / 2}px) scale(${s})`, opacity: .9 }], { duration: 190, easing: 'cubic-bezier(.3,.7,.4,1)' }).finished.catch(() => { }); g.remove(); RS.tick();
}
// 払う：向かい合う二つの座が、混沌ごしにぶつかる
async function sweepShow(v) {
  $$('.pv', ui).forEach(p => p.textContent = ''); const u = v.a * 2, w = u + 1, m = BD.m, vert = v.a === 0, d = vert ? m.ch + m.gap : m.cw + m.gap, ax = vert ? 'dy' : 'dx', [x, y] = mid();
  $('.atk', ui).classList.add('off'); say(`${EL[u]}${v.x} × ${EL[w]}${v.y} ＝ ${v.P}`); RS.seat(u, v.x); RS.seat(w, v.y, .04); RS.rush(0, v.P);
  await Promise.all([BD.to(u, { [ax]: -d * .10, s: 1.05 }, 130), BD.to(w, { [ax]: d * .10, s: 1.05 }, 130)]);
  await Promise.all([BD.to(u, { [ax]: d * .56 }, 130, 'in'), BD.to(w, { [ax]: -d * .56 }, 130, 'in')]);
  RS.clash(v.P); const k = Math.min(1, v.P / 40); BD.burst(x, y, 30 + 60 * k | 0, [u, w, 4], 380 + 320 * k); BD.ring(x, y, m.ch * (.8 + k)); C.x.F = .9; BD.to('x', { F: 0 }, 420); C[u].F = C[w].F = 1;
  if (!CALM) $('.bt', ui).animate([{ transform: 'none' }, { transform: `translate(${4 + 5 * k}px,${-3 - 4 * k}px)` }, { transform: `translate(${-3 - 4 * k}px,${3 + 3 * k}px)` }, { transform: 'none' }], { duration: 230 });
  const back = (e) => BD.to(e, { dx: 0, dy: 0, s: 1, F: 0 }, 380); back(u); back(w); await wait(90);
}

/* 操作 */
const act = a => tut < 0 || TUT[tut].ok(a);
async function commit(fn, from) {
  const before = { S: RT.copy(S), tut }, F = []; if (!fn(F)) return; busy = true; sel = null; warn = false; tip = null; if (tut >= 0) { tut++; if (tut >= TUT.length) tut = -1; } markHand(); say('');
  if (F.some(f => f.ev === 'draw')) hist = []; else hist.push(before);
  await run(F, from); if (mode !== 'battle') return; busy = false; G.st.big = Math.max(G.st.big, S.st.big);
  if (S.over) return finish();
  if (B.key === 'b1' && S.calm === 1 && tut < 0 && !REC.seen.two && S.plays < 3) setTip('two', '風と土は、横に払う。次の乱れは6。2×3でも、3×2でも');
  paint();
}
const why = t => { say(t, true); RS.tick(); };
function useCard(id, t, from) {
  const i = S.hand.findIndex(c => c.id === id), c = S.hand[i]; if (!c || busy) return;
  if (!act({ k: 'play', c })) return why(TUT[tut].t);
  if (S.plays <= 0) return why('手数を使いきった。払うか、手番を終える');
  if (!RT.canPlay(S, c, t)) return why(c.k === 'dark' ? '呑む攻めがない' : S.p[t] <= 0 ? '力のない座には使えない' : S.p[t] >= 9 && c.k === 'light' ? 'もう真理に届いている' : 'いまは使えない');
  commit(F => RT.play(S, i, t, F), from);
}
function sweep(a) {
  if (busy || !S || S.over) return; if (!act({ k: 'free', a })) return why(TUT[tut].t);
  if (S.used[a]) return why(`${KT[a]}は、この手番もう払った`); const z = [a * 2, a * 2 + 1].filter(e => S.p[e] <= 0); if (z.length) return why(`${z.map(e => EL[e]).join('と')}の座が空。向かい合う両方に力がいる`);
  commit(F => RT.free(S, a, F));
}
async function endTurn() {
  if (busy || S.over) return; if (tut >= 0) return why(TUT[tut].t);
  const Q = RT.copy(S); Q.sim = true; RT.endTurn(Q); if (Q.over === -1 && !warn) { warn = true; preview(null); return why('このまま終えると、器が砕ける。もう一度押すと終える'); }
  const f = RT.foe(S); if (!S.fresh && !S.hush && f.atk > 0) setTip('atk', `残った混沌は、手番の終わりに攻めてくる。${EL[f.e]}の攻めは向かいの${EL[f.e ^ 1]}が受け止め、余りが器を傷つける`);
  busy = true; warn = false; sel = null; hist = []; markHand(); say(''); $('.atk', ui).classList.add('off'); let F = []; RT.endTurn(S, F); await run(F); if (mode !== 'battle') return; if (S.over) { busy = false; return finish(); }
  F = []; RT.beginTurn(S, F); RS.turn(); $$('.corner', ui).forEach(c => c.classList.remove('done')); D.hand = D.hand.slice(); await run(F); busy = false; if (S.over) return finish(); trTip(); paint();
}
function finish() {
  RS.loop(null); const win = S.over === 1, lord = B.b === 2, fin = B.b === 'fin'; say(''); G.st.turn += S.turn; G.st.calm += S.calm; G.st.ring += S.st.ring; if (win) RS.win(); else { RS.lose(); G.broke++; }
  const before = Math.max(0, S.hp), m0 = G.max, heal = win ? lord ? m0 + TRIP.P.grow : Math.min(m0, before + TRIP.P.heal) : 0, back = Math.max(G.hp, Math.ceil(m0 * .7));
  if (win) { if (lord) G.max += TRIP.P.grow; G.hp = fin ? G.max : heal; adv(); } else G.hp = back; drop('bt'); saveTrip();   // 結果は、釦を待たずに保存
  setTimeout(() => { if (mode !== 'battle') return; const d = modal(`<div style="text-align:center"><h2>${win ? B.done : '器が、砕けた'}</h2><p style="margin:0 auto;max-width:28em">${win ? `${S.turn}手番。${S.calm}体の混沌のうち、${S.tune}体を調律しました。${fin ? '' : lord ? `器が満ち、ひとまわり大きくなりました（${heal}）。` : heal > before ? `器が${heal - before}癒えます。` : ''}` : `欠けらを集めて、この戦いの始めからやり直せます。器は${back}に直ります。`}</p><div class="row"><button type="button" class="btn pri" id="nx">${win ? '先へ進む' : 'もう一度挑む'}</button>${win ? '' : `${B.key === 'b1' ? '' : '<button type="button" class="btn" id="re">律を組み直す</button>'}<button type="button" class="btn" id="ttl">タイトルへ</button>`}</div></div>`);
    $('#nx').onclick = () => { d.remove(); show1(); };
    if (!win) { if ($('#re')) $('#re').onclick = () => { d.remove(); G.i--; show1(); }; $('#ttl').onclick = () => { d.remove(); title(); }; } $('#nx').focus({ preventScroll: true }); }, CALM ? 30 : 700);
}
function help() { const d = modal(`<div><h2>あそびかた</h2><ul><li><b>重ねる（合成）</b>手札を同じ元素の座に重ねると、力が足されます。9で真理。一手番に三枚まで。</li><li><b>払う（対消滅）</b>向かい合う座どうしをぶつけると、力のかけ算だけ混沌の乱れが鎮まります。縦と横、それぞれ一手番に一度。</li><li><b>調律</b>乱れをぴったり0にすると、攻められる前に、もう一手番まるごと動けます。手札は5枚まで、手数は3に戻り、縦と横の払いも、四隅の律も、もう一度使えます。余らせて鎮めたときは、残りの手数だけで続けます。</li><li><b>攻め</b>手番の終わりに残った混沌が攻めてきます。反対の元素の座が受け止め、余りが器を傷つけます。現れたばかりの混沌は攻めません。</li><li><b>律</b>四隅の技。条件がそろうと、ひとりでに鳴ります。一手番に一度ずつ。</li><li><b>混沌の性質</b>${TR.map(t => `〈${TRAIT[t].t}〉${t === 'shell' ? '数字' : ''}${TRAIT[t].d}。`).join('<br>')}</li><li><b>記録</b>旅は一手ごとに、いまの枠（記録${'一二三'[slot - 1]}）へ自動で保存されます。</li></ul><div class="row"><button type="button" class="btn pri" id="cl">閉じる</button><button type="button" class="btn" id="qt">タイトルへ</button></div></div>`); $('#cl', d).onclick = () => d.remove(); $('#qt', d).onclick = () => { d.remove(); mode = ''; busy = false; RS.loop(null); title(); }; }
ui.addEventListener('click', e => { if (mode !== 'battle') return; const t = e.target; if (t.closest('#help')) return help(); if (busy) return; const w = t.closest('.sweep button'); if (w) return sweep(+w.dataset.a); if (t.closest('#end')) return endTurn(); if (t.closest('#undo') && hist.length) { const h = hist.pop(); S = h.S; tut = h.tut; C.x.s = 1; setFoe(S.q[0]); sel = null; clearCan(); warn = false; tip = null; RS.tick(); return paint(); }
  const c = t.closest('.hand .card'); if (c && e.detail === 0) tapCard(+c.dataset.id); });
function tapCard(id) {
  const c = S.hand.find(c => c.id === id); if (!c) return; if (c.k === 'el' || c.k === 'dark') return useCard(id, 0, cardPos(id)); if (S.plays <= 0) return why('手数を使いきった。払うか、手番を終える');
  sel = sel === id ? null : id; const can = [0, 1, 2, 3].filter(e => RT.canPlay(S, c, e)); if (sel && !can.length) { sel = null; return why('使える座がない。先に座を育てる'); } $$('.seat', ui).forEach((s, e) => s.classList.toggle('can', sel != null && can.includes(e))); markHand(); say();
}
const cardPos = id => { const b = $(`.hand .card[data-id="${id}"]`, ui); return b ? toStage(b.getBoundingClientRect()) : null; };
let drag = null, sw = null;
function hands() {
  const hand = $('.hand', ui), board = $('.board', ui);
  hand.addEventListener('pointerdown', e => { const b = e.target.closest('.card'); if (!b || busy || drag) return; RS.wake(); drag = { id: +b.dataset.id, b, x: e.clientX, y: e.clientY, on: false, p: e.pointerId, t: 0 }; if (S.plays > 0) preview(drag.id); });
  hand.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || busy || drag || sel != null) return; const b = e.target.closest('.card'), c = b && S.hand.find(c => c.id === +b.dataset.id); if (c && c.k !== 'light' && c.k !== 'pure' && S.plays > 0) { preview(c.id); } });
  hand.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !busy && !drag) preview(null); });
  board.addEventListener('pointerdown', e => { if (busy || S.over) return; RS.wake(); const c = e.target.closest('.cell'); if (!c) return; const e0 = c.dataset.e != null ? +c.dataset.e : null;
    if (sel != null) { if (e0 != null && RT.canPlay(S, S.hand.find(c => c.id === sel), e0)) { const id = sel; clearCan(); return useCard(id, e0, cardPos(id)); } sel = null; clearCan(); markHand(); return say(); }
    sw = { p: e.pointerId, x: e.clientX, y: e.clientY, from: e0 != null ? e0 : c.classList.contains('foe') ? 'x' : 'c', c, done: false }; });
}
const clearCan = () => $$('.seat', ui).forEach(s => s.classList.remove('can', 'hot'));
const under = (x, y) => { const s = stage.getBoundingClientRect(), m = BD.m, px = x - s.left, py = y - s.top; for (const e of [0, 1, 2, 3]) { const [a, b] = seatAt(e); if (Math.abs(px - a) < m.cw * .62 && Math.abs(py - b) < m.ch * .60) return e; } return null; };
const overBoard = (x, y) => { const s = stage.getBoundingClientRect(), m = BD.m, px = x - s.left, py = y - s.top; return px > m.x - 30 && px < m.x + m.cw * 3 + m.gap * 2 + 30 && py > m.y - 30 && py < m.y + m.ch * 3 + m.gap * 2 + 8; };
addEventListener('pointermove', e => {
  if (drag && e.pointerId === drag.p) {
    const s = stage.getBoundingClientRect(); if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) { drag.on = true; const c = S.hand.find(c => c.id === drag.id); drag.c = c; const g = drag.g = document.createElement('div'); g.className = `${cardCls(c)} ghost`; g.innerHTML = cardIn(c); stage.append(g); drag.b.classList.add('drag'); }
    if (drag.on) { const g = drag.g, x = e.clientX - s.left - g.offsetWidth / 2, y = e.clientY - s.top - g.offsetHeight * .62; drag.pos = [x, y]; g.style.transform = `translate(${x}px,${y}px)`; const c = drag.c, t = c.k === 'light' || c.k === 'pure' ? under(e.clientX, e.clientY) : overBoard(e.clientX, e.clientY) ? (c.k === 'el' ? c.e : 'x') : null; if (t !== drag.t || !drag.pv) { drag.t = t; drag.pv = true; clearCan(); if (t != null && t !== 'x') { $(`.s${t}`, ui).classList.add('hot'); if (c.e2 != null) $(`.s${c.e2}`, ui).classList.add('hot'); } if (S.plays > 0) preview(c.id, t === 'x' || t == null ? 0 : t); } }
  }
  if (sw && e.pointerId === sw.p && !sw.done) {
    const s = stage.getBoundingClientRect(); BD.trailTo(e.clientX - s.left, e.clientY - s.top); const dx = e.clientX - sw.x, dy = e.clientY - sw.y, ax = Math.abs(dx), ay = Math.abs(dy), m = BD.m; let a = null;
    if (sw.from === 'x') { if (ay > m.ch * .5 && ay > ax) a = 0; else if (ax > m.cw * .6 && ax > ay) a = 1; }
    else if (sw.from === 0 || sw.from === 1) { if ((sw.from === 0 ? dy : -dy) > m.ch * .9 && ay > ax) a = 0; } else if (sw.from === 2 || sw.from === 3) { if ((sw.from === 2 ? dx : -dx) > m.cw * .9 && ax > ay) a = 1; }
    if (a != null) { sw.done = true; sweep(a); }
  }
});
const up = e => {
  if (drag && e.pointerId === drag.p) { const d = drag; drag = null; clearCan(); if (d.g) d.g.remove(); d.b.classList.remove('drag'); if (e.type === 'pointercancel' || busy || mode !== 'battle') { if (mode === 'battle' && !busy) preview(null); return; }
    if (!d.on) { preview(null); return tapCard(d.id); } if (d.t == null) { preview(null); return say(); } preview(null); return useCard(d.id, d.t === 'x' ? 0 : d.t, d.pos); }
  if (sw && e.pointerId === sw.p) { const w = sw; sw = null; if (!w.done && !busy && mode === 'battle' && w.from === 'x' && Math.hypot(e.clientX - w.x, e.clientY - w.y) < 10) { const f = RT.foe(S); if (f) say(`${f.name}：${traits(f).map(t => `〈${trName(t, f)}〉${trText(t, f)}。`).join('') || `${EL[f.e]}の攻めは、向かいの${EL[f.e ^ 1]}の座が受け止める`}`, true); }
    if (!w.done && !busy && mode === 'battle' && w.from === 'c' && Math.hypot(e.clientX - w.x, e.clientY - w.y) < 10) { const c = +w.c.dataset.c, s = S.sk[c]; say(s ? `${CORNER[c]}の隅：${whenText(s, c)}${whatText(s, c)}${S.rung[c] ? '（この手番は鳴った）' : ''}` : `${CORNER[c]}の隅。${CSEAT[c]}のとなり。律を置ける場所`, true); } }
};
addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('keydown', e => { if (mode !== 'battle' || busy || $('.ovl', stage) || e.metaKey || e.ctrlKey) return; const k = e.key, to = sel != null ? ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(k) : -1; if (to >= 0) { e.preventDefault(); const id = sel; clearCan(); return useCard(id, to, cardPos(id)); } if (/^[1-9]$/.test(k) && S.hand[k - 1]) tapCard(S.hand[k - 1].id); else if (k === 'v' || k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); sweep(0); } else if (k === 'h' || k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); sweep(1); } else if (k === 'z') $('#undo').click(); });

/* ── 世界図 ── */
function map(s) {
  RS.page(); const all = G.done.length === 4, one = G.first && !G.done.length; let sel = all ? 4 : null;
  const ld = (e, st) => { const L = LANDS[e], ok = G.done.includes(e); return `<button type="button" class="cell land ${ok ? 'lit' : all ? 'dim' : 'open'}" data-l="${e}" ${ok || all ? 'disabled' : ''} style="${st.slice(7, -1)};background-image:url(art/${L.k}${ok ? '-q' : ''}-c.jpg)">${L.n}</button>`; };
  screen('map', `<div class="sheet"><div><h2>${all ? '四つの音が、そろった' : G.done.length ? `${LANDS[G.done[G.done.length - 1]].n}の音が、もどった` : '世界は、四つの音を待っている'}</h2><p class="mp"></p><div class="world">${plainBoard((c, st) => `<div class="cell corner ${G.sk[c] ? 'has' : ''}" ${st}>${G.sk[c] ? ritsu(G.sk[c]) : CORNER[c]}</div>`, ld, st => `<button type="button" class="cell land ${all ? 'open' : 'dim'}" data-l="4" ${all ? '' : 'disabled'} style="${st.slice(7, -1)};background-image:url(art/utsuro-c.jpg)">空の座</button>`)}</div>
   <div class="row"><button type="button" class="btn pri" id="ok" disabled>行く</button><button type="button" class="btn" id="dk">山札（${G.deck.length}）</button><button type="button" class="btn" id="ttl">タイトルへ</button></div></div></div>`, 'veil');
  const draw = () => { $$('.land', ui).forEach(x => x.classList.toggle('sel', +x.dataset.l === sel)); $('#ok').disabled = sel == null; $('#ok').textContent = sel == null ? '国を選ぶ' : sel === 4 ? '空の座へ' : `${LANDS[sel].n}へ`;
    $('.mp', ui).innerHTML = sel === 4 ? '師が、そこにいる。<br>最後の混沌は、乱れがどれも、同じ数どうしのかけ算です。' : sel != null ? `${LANDS[sel].e}。主は〈${LORD[sel].name}〉<br>${TRIP.TRAIT[Object.keys(LORD[sel].x)[0]].t}：${trText(Object.keys(LORD[sel].x)[0], LORD[sel].x)}。` : `器 ${G.hp}／${G.max}　　あと${4 - G.done.length}つ<br>次に行く国を選びます。どこから回ってもかまいません。`; };
  $('.world', ui).onclick = e => { const b = e.target.closest('.land'); if (!b || b.disabled) return; sel = +b.dataset.l; RS.wake(); RS.seat(sel === 4 ? 0 : sel, 6); draw(); };
  $('#ok').onclick = () => { if (sel === 4) enter('fin'); else enter('land', sel); RS.join(); show1(); }; $('#dk').onclick = deckView; $('#ttl').onclick = title; draw();
}

/* ── おわり ── */
function credit() {
  RS.win(); const s = G.st, l = G.last || 'spark'; if (!G.counted) { G.counted = 1; REC.clears++; if (!REC.ends.includes(l)) REC.ends.push(l); REC.depth = Math.max(REC.depth, Math.min(5, G.depth + 1)); saveRec(); saveTrip(); }
  screen('credit', `<div class="sheet"><div><h2>律合わせ</h2><p>結末「${STORY.ends[l].n}」　${REC.ends.length}／6</p><div class="ends">${Object.keys(SHIMO).map(k => REC.ends.includes(k) ? `<div class="end${k === l ? ' now' : ''}">${ritsu({ u: 'tune', l: k })}<small>${STORY.ends[k].n}</small></div>` : `<div class="end non"><span>調律すれば、</span><small>まだ見ぬ結末</small></div>`).join('')}</div>
   <div class="stats"><span><b>${s.tune}／${s.calm}</b>調律した混沌</span><span><b>${s.big}</b>いちばん大きな払い</span><span><b>${s.turn}</b>手番</span><span><b>${G.broke}</b>砕けた器</span></div><p>${G.depth < 5 ? `次の旅は、深さ${G.depth + 1}まで選べます。混沌が、すこし強くなります。` : 'いちばん深い旅を、鎮めました。'}はじめに訪れる国も選べます。</p><div class="row"><button type="button" class="btn pri" id="ttl">タイトルへ</button></div></div></div>`, 'veil');
  $('#ttl').onclick = () => { drop('v2', 'bt'); title(); };
}
window.RITSU = { get S() { return S; }, get G() { return G; }, set G(v) { G = v; }, get REC() { return REC; }, get slot() { return slot; }, get busy() { return busy; }, get mode() { return mode; }, cur, show1, enter, title, newTrip, ritsu, useCard, sweep, endTurn };
title();
}
