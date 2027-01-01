/* 律合わせ：画面・操作・旅の流れ */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $('#stage'), ui = $('#ui'), { cards: C, CALM } = BD;
const wait = ms => new Promise(r => setTimeout(r, CALM ? Math.min(ms, 20) : ms));
const SAVE = 'ritsu.v1', KEY_SND = 'ritsu.snd';
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
let G = null, mode = '', wide = false;          // G：旅の記録（一段ごとに保存）
if (load(KEY_SND) === false) RS.on = false;

/* ── 部品 ── */
const ic = { up: 'M6 1 11 10H1z', down: 'M6 11 1 2h10z', left: 'M1 6 10 1v10z', right: 'M11 6 2 11V1z' };
const ritsu = (s, big) => { const n = RT.power(s), L = SHIMO[s.l]; return `<span class="ritsu"><span class="ku k${KAMI[s.u].t.length}"><span class="kami">${KAMI[s.u].t}</span><span class="shimo f-${s.l}">${L.t}</span></span><small style="background-image:url(art/${L.art}.jpg)"><span>${L.s(n)}</span></small></span>`; };
const cardIn = c => c.k !== 'el' ? `<img alt="" src="art/${c.k}.jpg"><b>${SP[c.k].k}</b>`
  : c.e2 != null ? `<img alt="" src="art/e${c.e}${c.n + 2}.jpg"><img class="hf" alt="" src="art/e${c.e2}${c.n2 + 3}.jpg"><b class="e${c.e}">${c.n}</b><span class="s1 e${c.e}">${EL[c.e]}</span><b class="b2 e${c.e2}">${c.n2}</b><span class="e${c.e2}">${EL[c.e2]}</span>`
  : `<img alt="" src="art/e${c.e}${c.n}.jpg"><b>${c.n}</b><span>${EL[c.e]}</span>`;
const cardCls = c => c.k !== 'el' ? `card sp ${c.k}` : c.e2 != null ? 'card du' : `card e${c.e}`;
const cardName = c => c.k !== 'el' ? `${SP[c.k].k}〈${SP[c.k].n}〉` : c.e2 != null ? `${EL[c.e]}${c.n}と${EL[c.e2]}${c.n2}` : `${EL[c.e]} ${c.n}`;
const whenText = (s, c) => { const [a, b] = CSEAT[c].split('と'); return { grow: `${a}か${b}の座が育ったとき、`, guard: `${a}か${b}の座が攻めを受け止めたとき、`, even: `${a}か${b}の座が、向かいと同じ力になったとき、` }[s.u] || KAMI[s.u].d + '、'; };
const whatText = (s, c) => s.l === 'soil' ? `${CSEAT[c]}の、低いほうの力が${RT.power(s)}増える` : SHIMO[s.l].d(RT.power(s));

function setBg(name) {
  const w = stage.clientWidth > stage.clientHeight ? 'w' : 't', url = `url(art/${name}-${w}.jpg)`, L = $$('#bg i'), on = L.find(x => x.classList.contains('on'));
  if (on && on.dataset.u === url) return; const nx = L.find(x => x !== on) || L[0]; nx.style.backgroundImage = url; nx.dataset.u = url; nx.dataset.n = name; nx.classList.add('on'); on && on.classList.remove('on');
}
function layout() {
  const W = stage.clientWidth, H = stage.clientHeight; wide = W >= 820 && W > H * .95; stage.classList.toggle('wide', wide); let ch;
  if (mode === 'title') ch = wide ? Math.min((H - 90) / 3.2, (W * .46) / 3 / .714) : Math.min((H - 290) / 3.1, (W - 52) / 3 / .714);
  else if (wide) ch = (H - 66) / (3 + .92);
  else ch = Math.min((H - 262) / (3 + .80), (W - 40) / 3 / .714);
  ch = Math.max(74, Math.min(230, ch)); const cw = ch / 1.4, hw = wide ? cw * .92 : Math.min(cw * .84, (W - 50) / 5);
  for (const [k, v] of [['--ch', ch], ['--cw', cw], ['--hw', hw], ['--gap', wide ? 10 : 8]]) stage.style.setProperty(k, v.toFixed(2) + 'px');
  const b = $('.bw .board', ui); if (b) BD.fit(b); else BD.hide(); BD.fxFit(); if (D && $('.hand', ui)) { paintHand(); if (!busy) markHand(); }
  const on = $('#bg i.on'); if (on) { const w = W > H ? 'w' : 't', u = `url(art/${on.dataset.n}-${w}.jpg)`; if (on.dataset.u !== u) { on.style.backgroundImage = u; on.dataset.u = u; } }
}
let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
document.fonts && document.fonts.ready.then(() => layout());
function screen(m, html, cls = '') { mode = m; stage.className = [cls, BD.ok ? '' : 'nogl', wide ? 'wide' : ''].join(' ').trim(); ui.innerHTML = html; for (const k in C) { const c = C[k]; c.el = null; c.dx = c.dy = c.r = c.F = 0; c.s = c.a = 1; c.V = 0; } layout(); }
const boardHTML = (corner, seat, mid) => `<div class="bw"><div class="board">${BD.CPOS.map(([x, y], c) => corner(c, `style="--x:${x};--y:${y}"`)).join('')}${BD.POS.map(([x, y], e) => seat(e, `style="--x:${x};--y:${y}"`)).join('')}${mid('style="--x:1;--y:1"')}</div></div>`;
const bind = () => { for (const k of [0, 1, 2, 3]) C[k].el = $(`.seat.s${k}`, ui); C.x.el = $('.foe', ui); BD.paintFlat(); };
const sndBtn = () => `<button type="button" id="snd">音：${RS.on ? 'あり' : 'なし'}</button>`;
ui.addEventListener('click', e => { if (e.target.closest('#snd')) { RS.on = !RS.on; RS.wake(); store(KEY_SND, RS.on); e.target.closest('#snd').textContent = `音：${RS.on ? 'あり' : 'なし'}`; } });

/* ── 題 ── */
let titleRun = 0;
function title() {
  document.documentElement.classList.remove('playing'); RS.hum(null); setBg('utsuro'); const sv = load(SAVE), my = ++titleRun;
  const sk = [{ u: 'grow', l: 'spark' }, { u: 'even', l: 'soil' }, { u: 'free', l: 'heal' }, { u: 'dawn', l: 'draw' }];
  screen('title', `<div class="ttl"><h1>律合わせ<small>調律師になって、混沌にのまれた四つの国をめぐる、物語のカードゲーム。題は仮です</small></h1>${boardHTML((c, s) => `<div class="cell corner has" ${s}>${ritsu(sk[c])}</div>`, (e, s) => `<div class="cell seat s${e}" ${s}><span class="n"></span><span class="k">${EL[e]}</span></div>`, s => `<div class="cell foe" ${s}><span class="hp">36</span></div>`)}
   <div class="row">${sv && sv.i > 0 ? '<button type="button" class="btn pri" id="cont">つづきから</button><button type="button" class="btn" id="new">はじめから</button>' : '<button type="button" class="btn pri" id="new">物語をはじめる</button>'}<button type="button" class="btn" id="read">企画を読む</button></div></div>`, 'title');
  bind(); C.x.E = 0; C.x.L = 7; C.x.A = .5;
  const show = p => p.forEach((v, e) => { BD.to(e, { L: v }, 1500, 'io'); $(`.s${e} .n`, ui).textContent = v; });
  const seq = [[6, 6, 3, 5], [4, 9, 6, 6], [6, 6, 8, 2], [9, 4, 5, 7]]; let i = 0; show(seq[0]);
  (async () => { while (my === titleRun && mode === 'title') { await new Promise(r => setTimeout(r, 3600)); if (my !== titleRun || mode !== 'title') return; show(seq[++i % 4]); } })();
  $('#new').onclick = () => { RS.wake(); newTrip(); }; if ($('#cont')) $('#cont').onclick = () => { RS.wake(); G = sv; if (!STEPS[G.i]) G.i = 0; fixIds(); go(G.i); };
  $('#read').onclick = () => $('#plan').scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' });
}
const fixIds = () => { for (const c of G.deck) CID = Math.max(CID, c.id); };
function newTrip() { G = { i: 0, hp: 30, max: 30, deck: DECK0(), ups: [], lows: [], sk: [null, null, null, null], seen: {}, st: { turn: 0, tune: 0, calm: 0, big: 0, ring: 0 } }; go(0); }
function go(i) {
  titleRun++; G.i = i; store(SAVE, G); document.documentElement.classList.add('playing'); scrollTo(0, 0); const s = STEPS[i]; if (!s) return title(); setBg(s.bg);
  const nx = STEPS[i + 1]; if (nx && nx.bg !== s.bg) new Image().src = `art/${nx.bg}-${stage.clientWidth > stage.clientHeight ? 'w' : 't'}.jpg`;
  ({ scene, battle, pick, ritsu: weave, map })[s.k](s);
}
const next = () => go(G.i + 1);

/* ── 物語 ── */
function scene(s) {
  RS.hum(null); const n = s.t.length, g = s.give;
  const half = g ? `<div class="give">${g.l ? `<div class="half f-${g.l}">${SHIMO[g.l].t}</div>` : ''}${g.u ? `<div class="half kami${g.l ? '' : ' nolow'}" style="font-family:'Yuji Syuku',serif">${KAMI[g.u].t}</div>` : ''}</div>` : '';
  screen('scene', `<div class="story">${half}<div class="v">${s.t.map((t, i) => `<p style="--i:${i}">${t}</p>`).join('')}</div>${s.place ? `<div class="place">${s.place}</div>` : ''}<div class="nav"><button type="button" class="btn pri" id="nx">次へ</button><button type="button" class="lnk" id="skip">物語をとばす</button></div></div>`);
  RS.page(); const t0 = performance.now(), st = $('.story', ui); let left = false;
  const leave = f => { if (left) return; left = true; if (g) { if (g.u && !G.ups.includes(g.u)) G.ups.push(g.u); if (g.l && !G.lows.includes(g.l)) G.lows.push(g.l); } f(); };
  st.onclick = e => { if (e.target.closest('#skip')) return leave(() => { let j = G.i + 1; while (STEPS[j].k === 'scene') { const h = STEPS[j].give; if (h) { if (h.u && !G.ups.includes(h.u)) G.ups.push(h.u); if (h.l && !G.lows.includes(h.l)) G.lows.push(h.l); } j++; } go(j); });
    const v = $('.v', ui); if (!CALM && performance.now() - t0 < n * 750 - 200 && !v.classList.contains('all')) { v.classList.add('all'); return; } leave(next); };
}

/* ── 札を選ぶ ── */
function pick(s) {
  RS.hum(null); RS.page(); const cs = s.of();
  const tx = c => c.k !== 'el' ? `<strong>${SP[c.k].k}〈${SP[c.k].n}〉</strong><strong class="b">${SP[c.k].t}</strong>${SP[c.k].d}` : c.e2 != null ? `<strong>${cardName(c)}</strong>二つの座に重なる。同じ手数で、縦と横の両方が育つ。` : `<strong>${cardName(c)}</strong>いまの${EL[c.e]}の札より大きい。一手で${c.n}育つ。`;
  screen('pick', `<div class="sheet"><div><h2>${s.h}</h2><p>${s.p}</p><div class="opts">${cs.map((c, i) => `<button type="button" data-i="${i}"><span class="${cardCls(c)}">${cardIn(c)}</span>${tx(c)}</button>`).join('')}</div></div></div>`, 'veil');
  let done = false; $('.opts', ui).onclick = e => { const b = e.target.closest('button'); if (!b || done) return; done = true; RS.join(); G.deck.push(cs[+b.dataset.i]); b.style.cssText = 'background:#fff;color:#111'; setTimeout(next, CALM ? 10 : 520); };
}

/* ── 律を合わせる ── */
function weave(s) {
  RS.hum(null); let sel = null; const sk = G.sk.slice();
  const used = k => sk.filter(Boolean).map(x => x[k]), freeU = G.ups.filter(u => !used('u').includes(u)), freeL = G.lows.filter(l => !used('l').includes(l));
  let fresh = freeU.length && freeL.length ? { u: freeU[0], l: freeL[0] } : null;
  const place = () => {
    const first = s.join; if (fresh && !first) { const c = [3, 1, 2, 0].find(c => !sk[c]); sk[c] = fresh; sel = c; fresh = null; }
    const draw = () => {
      const full = sk.filter(Boolean).length;
      screen('weave', `<div class="sheet"><div><h2>${first ? 'どの隅に置きますか' : s.h}</h2><p>${first ? '律は、となり合う二つの座を聴いています。' : s.p}</p><div class="weave">${boardHTML((c, st) => `<div class="cell corner ${sk[c] ? 'has' : ''} ${(fresh || sel != null) && !sk[c] ? 'tg' : ''} ${sel === c ? 'pick' : ''}" data-c="${c}" role="button" tabindex="0" aria-label="${CORNER[c]}の隅" ${st}>${sk[c] ? ritsu(sk[c]) : CORNER[c]}</div>`, (e, st) => `<div class="cell mini m${e}" style="${st.slice(7, -1)};background-image:url(art/e${e}5.jpg)">${EL[e]}</div>`, st => `<div class="cell mini" style="${st.slice(7, -1)};background-image:url(art/x0.jpg)"></div>`).replace('class="bw"', '')}
        <div class="desc">${desc()}</div><div class="row" style="margin:0">${full > 1 ? '<button type="button" class="btn" id="swap">下の句を入れ替える</button>' : ''}<button type="button" class="btn pri" id="ok" ${full ? '' : 'disabled'}>これで行く</button></div></div></div></div>`, 'veil');
      BD.hide();
      $('.weave .board', ui).onclick = e => { const k = e.target.closest('.corner'); if (k) tap(+k.dataset.c); };
      $('.weave .board', ui).onkeydown = e => { const k = e.target.closest('.corner'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(+k.dataset.c); } };
      $('#ok').onclick = () => { G.sk = sk; next(); };
      if ($('#swap')) $('#swap').onclick = () => { const cs = [0, 1, 2, 3].filter(c => sk[c]); const ls = cs.map(c => sk[c].l); cs.forEach((c, i) => { sk[c] = { u: sk[c].u, l: ls[(i + 1) % ls.length] }; }); RS.join(); draw(); };
    };
    const desc = () => { const c = sel; if (c != null && sk[c]) return `<b>${CORNER[c]}の隅</b>　${whenText(sk[c], c)}<br>${whatText(sk[c], c)}。${full() > 1 ? '別の隅を押すと動かせます。' : ''}`; return fresh ? `${KAMI[fresh.u].t}${SHIMO[fresh.l].t}<br>隅を押すと、そこに置きます。` : '律を押すと、働きが読めます。'; };
    const full = () => sk.filter(Boolean).length;
    const tap = c => { RS.wake();
      if (fresh) { sk[c] = fresh; fresh = null; sel = c; RS.corner(c); return draw(); }
      if (sel != null && sel !== c) { [sk[sel], sk[c]] = [sk[c], sk[sel]]; sel = c; RS.corner(c); return draw(); }
      if (sk[c]) { sel = sel === c && full() > 1 ? null : c; RS.corner(c); draw(); } };
    draw();
  };
  if (!s.join || !fresh) return place();
  screen('join', `<div class="sheet"><div><h2>${s.h}</h2><p>${s.p}</p><div class="joinbox"><div class="half kami" style="font-family:'Yuji Syuku',serif">${KAMI[fresh.u].t}</div><div class="half shimoh f-${fresh.l}">${SHIMO[fresh.l].t}</div></div><div class="row"><button type="button" class="btn pri" id="jn">句を合わせる</button></div></div></div>`, 'veil'); RS.page();
  const box = $('.joinbox', ui), a = $('.kami', box), b = $('.shimoh', box); let joined = false;
  const join = async () => { if (joined) return; joined = true; b.style.transition = ''; const gap = a.getBoundingClientRect().left - b.getBoundingClientRect().right + (parseFloat(b.dataset.dx) || 0); b.style.transform = `translateX(${gap / 2}px)`; a.style.transform = `translateX(${-gap / 2}px)`; await wait(330); RS.join(); const r = box.getBoundingClientRect(), t = stage.getBoundingClientRect(), x = r.left + r.width / 2 - t.left, y = r.top + r.height / 2 - t.top; BD.burst(x, y, 46, [4, 0], 380); BD.ring(x, y, 190); box.innerHTML = ritsu(fresh); $('#jn').style.visibility = 'hidden'; $('h2', ui).textContent = `${KAMI[fresh.u].t}${SHIMO[fresh.l].t}`; $('p', ui).textContent = `${KAMI[fresh.u].d}、${SHIMO[fresh.l].d(RT.power(fresh))}。`; await wait(1900); place(); };
  $('#jn').onclick = () => { RS.wake(); join(); };
  box.onpointerdown = e => { if (joined || !e.target.closest('.half')) return; const x0 = e.clientX; b.style.transition = 'none'; const mv = ev => { const d = Math.max(-30, Math.min(54, ev.clientX - x0)); b.dataset.dx = d; b.style.transform = `translateX(${d}px)`; if (d > 40) { up(); join(); } }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!joined) { b.style.transition = ''; b.style.transform = ''; b.dataset.dx = 0; } }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); };
}

/* ── 戦い ── */
let S = null, D = null, B = null, busy = false, hist = [], sel = null, tip = null, tut = -1, warn = false;
const TUT = [
  { t: '手札の「火 2」を、上の火の座へ。押しても、運んでもかまいません', ok: a => a.k === 'play' && a.c.e === 0 && a.c.n === 2, card: c => c.e === 0 && c.n === 2 },
  { t: '向かいの水も育てます。「水 2」を、下の座へ', ok: a => a.k === 'play' && a.c.e === 1 && a.c.n === 2, card: c => c.e === 1 && c.n === 2 },
  { t: 'まんなかを、上から下へ指で払います。火2×水2で、4 鎮まります', ok: a => a.k === 'free' && a.a === 0, sweep: 0 },
];
const KT = ['縦', '横'];
function battle(st) {
  D = null; B = { ...BATTLES[st.b], key: st.b }; S = RT.start({ deck: G.deck, foes: B.foes, skills: G.sk, hp: G.hp, maxHp: G.max, fixed: B.fixed }); hist = []; sel = null; tip = null; warn = false; busy = true; tut = B.tut ? 0 : -1;
  screen('battle', `<div class="bt"><div class="top"><div class="tools">${sndBtn()}<button type="button" id="help">あそびかた</button></div><div class="vessel"><span>器</span><b id="hp"></b><em id="hpd"></em><u><i></i><s></s></u></div><div class="queue"><span>次<i>の混沌</i></span><div class="qs"></div></div></div>
   <div class="say" role="status"></div>
   ${boardHTML((c, s) => `<div class="cell corner ${G.sk[c] ? 'has' : ''}" data-c="${c}" ${s}>${G.sk[c] ? ritsu(G.sk[c]) : CORNER[c]}</div>`, (e, s) => `<div class="cell seat s${e}" data-e="${e}" ${s}><span class="n">0</span><span class="k">${EL[e]}</span><span class="t"></span><em class="pv"></em></div>`, s => `<div class="cell foe" ${s}><span class="nm"></span><span class="hp"></span><span class="lb">乱れ</span></div><div class="atk off"></div>`)}
   <div class="sweep"><button type="button" data-a="0"></button><button type="button" data-a="1"></button></div><div class="hand"></div>
   <div class="acts"><button type="button" class="btn" id="undo">一手戻す</button><div class="plays"></div><button type="button" class="btn" id="end">手番を終える</button></div></div>`, 'fight');
  bind(); D = { p: [0, 0, 0, 0], hand: [], q: S.q.slice(), fresh: false }; for (const k of [0, 1, 2, 3]) C[k].L = 0;
  hands(); setFoe(S.q[0], true); paint(); RS.turn();
  (async () => { big(B.title, true); await wait(900); const F = []; RT.beginTurn(S, F); await run(F); if (B.lord) setTip('lord', `主は、手番ごとに攻めが${B.foes[2].rise}ずつ強くなる。守りながら、大きく育てて払う`); busy = false; paint(); })();
}
function big(t, small) { const d = document.createElement('div'); d.className = 'big' + (small ? ' s' : ''); d.textContent = t; stage.append(d); setTimeout(() => d.remove(), small ? 1000 : 1500); }
function pop(x, y, t, col) { const d = document.createElement('div'); d.className = 'pop'; d.textContent = t; d.style.cssText = `left:${x}px;top:${y}px;${col || ''}`; stage.append(d); setTimeout(() => d.remove(), 1000); }
function setTip(key, t) { if (G.seen[key]) return; G.seen[key] = 1; store(SAVE, G); tip = t; }
function setFoe(f, first) { if (!f) return; const x = $('.foe', ui); $('.nm', x).textContent = f.name; $('.hp', x).textContent = f.hp; $('.lb', x).textContent = `${EL[f.e]}の乱れ`; x.classList.toggle('lord', !!f.lord); C.x.E = f.e; C.x.A = f.lord ? .9 : .45; C.x.a = 1; D.f = f; if (first) C.x.L = lvOf(f); BD.paintFlat(); RS.hum(f.hp); }
const lvOf = f => 2 + 6.4 * Math.max(0, f.hp) / f.hp0;
const num = (e, v) => { const n = $(`.s${e} .n`, ui); n.textContent = v; n.classList.toggle('z', v === 0); $(`.s${e} .t`, ui).textContent = TIER[RT.tier(v)]; D.p[e] = v; };
function paintHand() {
  const h = $('.hand', ui), n = D.hand.length, w0 = parseFloat(stage.style.getPropertyValue('--hw')), w1 = ((wide ? w0 * 5 + 36 : stage.clientWidth - 24) - (n - 1) * (wide ? 9 : 6)) / n; h.style.setProperty('--hw', Math.min(w0, w1).toFixed(1) + 'px'); h.style.minHeight = w0 * 1.4 + 'px'; h.innerHTML = D.hand.map((c, i) => `<button type="button" class="${cardCls(c)}" data-id="${c.id}" aria-label="${cardName(c)}">${cardIn(c)}</button>`).join('');
}
function markHand() { const T = TUT[tut]; $$('.hand .card', ui).forEach(b => { const c = D.hand.find(c => c.id === +b.dataset.id); b.classList.toggle('no', !!(S.plays <= 0 || (c.k !== 'el' && ![0, 1, 2, 3].some(t => RT.canPlay(S, c, t))) || (T && !(T.card && T.card(c))))); b.classList.toggle('hl', !!(T && T.card && T.card(c))); b.classList.toggle('sel', sel === c.id); }); }
// いまの局面をそのまま画面に写す
function paint() {
  if (mode !== 'battle') return; const f = RT.foe(S);
  const ids = D.hand.map(c => c.id).join(); D.hand = S.hand.slice(); if (ids !== D.hand.map(c => c.id).join() || !$('.hand .card', ui)) paintHand(); markHand();
  for (const e of [0, 1, 2, 3]) { num(e, S.p[e]); if (Math.abs(C[e].L - S.p[e]) > .01) BD.to(e, { L: S.p[e] }, 250); C[e].V = S.veil[e]; }
  for (let c = 0; c < 4; c++) $(`.corner[data-c="${c}"]`, ui).classList.toggle('done', !!S.rung[c]);
  if (f) { $('.foe .hp', ui).textContent = f.hp; C.x.L = lvOf(f); }
  $('.qs', ui).innerHTML = S.q.slice(1, 4).map(q => `<div class="q${q.lord ? ' lord' : ''}" style="background-image:url(art/x${q.e}.jpg)" title="${q.name}">${q.hp}<small>${EL[q.e]} ${q.atk}</small></div>`).join('') || '<span>これで最後</span>';
  atkPill(); preview(null);
  $('.plays', ui).innerHTML = `手数 ${Array.from({ length: Math.max(S.base, S.plays) }, (_, i) => `<i class="${i < S.plays ? '' : 'u'}"></i>`).join('')}`;
  $('#undo').disabled = !hist.length || busy;
  say();
}
const LEFT = [[0, -1, 'up'], [0, 1, 'down'], [-1, 0, 'left'], [1, 0, 'right']];
function atkPill() {
  const f = RT.foe(S), a = $('.atk', ui), off = !f || S.fresh || S.hush || f.atk <= 0 || S.over; a.classList.toggle('off', !!off); if (off) return;
  const o = f.e ^ 1, [dx, dy, d] = LEFT[o], m = BD.m; a.style.left = m.cw * 1.5 + m.gap + dx * (m.cw + m.gap) / 2 + 'px'; a.style.top = m.ch * 1.5 + m.gap + (dy ? dy * (m.ch + m.gap) / 2 : m.ch * .27) + 'px'; a.innerHTML = `攻め ${EL[f.e]}${f.atk}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${ic[d]}"/></svg>`;
}
// 札を使うとどうなるかを、重ねる前に見せる（i：手札の id、t：座）
function preview(id, t = 0) {
  let P = S; const i = S.hand.findIndex(c => c.id === id), c = S.hand[i];
  if (c && RT.canPlay(S, c, t)) { P = RT.copy(S); P.sim = true; P.sk = [null, null, null, null]; RT.play(P, i, t); }
  for (const e of [0, 1, 2, 3]) { const pv = $(`.s${e} .pv`, ui), ch = P !== S && P.p[e] !== S.p[e]; pv.textContent = ch ? `→ ${P.p[e]}` : ''; pv.className = 'pv'; }
  const f = RT.foe(S);
  for (const a of [0, 1]) { const b = $(`.sweep [data-a="${a}"]`, ui), x = P.p[a * 2], y = P.p[a * 2 + 1], n = x * y, can = RT.canFree(P, a), q = f ? f.hp : 0; b.innerHTML = S.used[a] ? `<span>${KT[a]}は払った</span>` : `<span>${KT[a]}に払う</span><b>${x || y ? `${x}×${y}＝${n}` : `${EL[a * 2]}×${EL[a * 2 + 1]}`}</b>`; b.className = !can ? 'off' : n === q ? 'fit' : n > q ? 'kill' : ''; }
  // 手番を終えたときの傷
  const Q = RT.copy(P); Q.sim = true; RT.endTurn(Q); const dmg = S.hp - Q.hp; $('#hpd').textContent = !S.over && dmg > 0 ? `−${dmg}` : ''; const s = $('.vessel s', ui), k = Math.max(0, S.hp) / S.max, k2 = Math.max(0, Q.hp) / S.max; s.style.transform = `translateX(${k2 * 100}%) scaleX(${dmg > 0 ? k - k2 : 0})`;
  $('#hp').textContent = Math.max(0, S.hp); $('.vessel i', ui).style.transform = `scaleX(${k})`;
  if (!c && f && !S.fresh && !S.hush && f.atk > 0 && !S.over) { const o = f.e ^ 1; if (Q.p[o] !== S.p[o]) { const pv = $(`.s${o} .pv`, ui); pv.textContent = `→ ${Q.p[o]}`; pv.className = 'pv dn'; } }
  const any = [0, 1].some(a => RT.canFree(S, a)); $('#end').classList.toggle('go', !busy && (S.plays <= 0 || !S.hand.length) && !any && tut < 0); $('#end').textContent = warn ? '器が砕けます。終える' : '手番を終える';
}
function say(t, isTip) {
  const el = $('.say', ui); if (!el) return; if (t == null) {
    const f = RT.foe(S); if (S.over || busy) t = '';
    else if (tut >= 0) { t = TUT[tut].t; isTip = true; }
    else if (tip) { t = tip; isTip = true; }
    else if (sel != null) t = `${cardName(S.hand.find(c => c.id === sel))}を重ねる座を選ぶ`;
    else { const fit = [0, 1].find(a => RT.canFree(S, a) && S.p[a * 2] * S.p[a * 2 + 1] === f.hp), kill = [0, 1].find(a => RT.canFree(S, a) && S.p[a * 2] * S.p[a * 2 + 1] > f.hp);
      t = fit != null ? `${KT[fit]}に払えば、ぴったり0で〈調律〉` : S.plays <= 0 ? ([0, 1].some(a => RT.canFree(S, a)) ? '手数を使いきった。払うか、手番を終える' : '手番を終える') : kill != null ? `${KT[kill]}に払えば鎮まる。ぴったりなら、もう一手番` : S.fresh ? 'いま現れた混沌は、この手番は攻めてこない' : `手札を重ねて座を育て、まんなかを払う`; }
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
      case 'hit': { const [x, y] = mid(); const el = $('.foe .hp', ui); if (v.src === 'spark') { BD.burst(x, y, 20, 0, 300); } pop(x + BD.m.cw * .05, y - BD.m.ch * .30, `−${v.n}`); RS.hum(Math.max(0, v.left)); const L0 = C.x.L, L1 = v.left > 0 ? lvOf({ hp: v.left, hp0: D.f.hp0 }) : .6; shake(C.x, 7); await BD.tween(Math.min(460, 160 + v.n * 9), t => { el.textContent = Math.max(0, Math.round(v.a + (Math.max(0, v.left) - v.a) * t)); C.x.L = L0 + (L1 - L0) * t; }); break; }
      case 'clink': pop(...mid(), 'はね返された'); await wait(400); break;
      case 'tune': { const [x, y] = mid(); G.st.tune++; RS.hum(0); RS.tune(); big('調律'); BD.to('x', { F: 1 }, 200); for (let k = 0; k < 4; k++) { const p = seatAt(k); BD.beam(p[0], p[1], x, y, 4, .5); } await wait(200); for (let k = 0; k < 3; k++) BD.ring(x, y, BD.m.ch * (1.2 + k * .7), 4, 1.1 + k * .2, 5); BD.burst(x, y, 90, [0, 1, 2, 3, 4], 620, { life: 1.1 }); for (const k of [0, 1, 2, 3]) { C[k].F = .5; BD.to(k, { F: 0 }, 900); } await BD.to('x', { s: 0 }, 420, 'in'); await wait(560); D.q.shift(); break; }
      case 'calm': { const [x, y] = mid(); RS.hum(null); RS.calm(); BD.burst(x, y, 44, [4, D.f.e], 360); BD.ring(x, y, BD.m.ch); pop(x, y, v.over ? `鎮めた（${v.over} 余り）` : '鎮めた', 'font-size:24px'); await BD.to('x', { s: 0, r: .5 }, 380, 'in'); C.x.r = 0; await wait(260); D.q.shift(); break; }
      case 'next': { setFoe(v.f); C.x.F = 0; C.x.L = 0; $('.qs', ui).firstElementChild?.remove(); $('.atk', ui).classList.add('off'); await BD.to('x', { s: 1, L: lvOf(v.f) }, 460, 'back'); break; }
      case 'again': if (B.key === 'b1') setTip('tune', 'ぴったり0にすると〈調律〉。札も手数も払いも戻り、もう一手番つづけられる'); else pop(mid()[0], mid()[1] + BD.m.ch * .9, 'もう一手番', 'font-size:22px'); D.again = true; break;
      case 'ring': { const c = $(`.corner[data-c="${v.c}"]`, ui), s = S.sk[v.c], [x, y] = BD.corner(v.c), m = mid(); c.classList.add('ring'); RS.corner(v.c); say(`${KAMI[s.u].t}${SHIMO[s.l].t}`); setTip('ring', '律が鳴った。律はそれぞれ、一手番に一度。調律すると、また鳴れる'); await wait(170); if (s.l === 'spark' || s.l === 'dusk') BD.beam(x, y, m[0], m[1], 0); await wait(210); setTimeout(() => { c.classList.remove('ring'); c.classList.add('done'); }, CALM ? 0 : 260); break; }
      case 'heal': if (v.n > 0) { RS.heal(); pop(...vesselAt(), `＋${v.n}`); } setHp(v.hp); await wait(160); break;
      case 'wane': pop(mid()[0], mid()[1] + BD.m.ch * .3, `攻め −${v.a - v.b}`, 'font-size:22px'); await wait(200); break;
      case 'plays': await wait(120); break;
      case 'hush': { const [x, y] = mid(); RS.dark(); $('.atk', ui).classList.add('off'); pop(x, y, '呑んだ'); BD.beam(x, y, ...seatAt(v.e), v.e); await BD.to('x', { s: .9 }, 160); await BD.to('x', { s: 1 }, 200); break; }
      case 'attack': { RS.lunge(); const [dx, dy] = LEFT[v.o], m = BD.m; say(`${D.f.name}の攻め　${EL[v.e]}${v.n}`); await BD.to('x', { dx: -dx * 12, dy: -dy * 12, s: 1.06 }, 210); await BD.to('x', { dx: dx * m.cw * .55, dy: dy * m.ch * .55, s: 1.04 }, 130, 'in'); const [x, y] = seatAt(v.o); BD.burst(x - dx * m.cw * .4, y - dy * m.ch * .4, 26, v.e, 330); BD.to('x', { dx: 0, dy: 0, s: 1 }, 320); break; }
      case 'guard': { const [x, y] = seatAt(v.e); RS.guard(); C[v.e].F = .5; BD.to(v.e, { F: 0 }, 300); if (!v.kept) pop(x, y + BD.m.ch * .2, `${v.d} 受けた`, 'font-size:22px'); shake(C[v.e], 5); await wait(240); break; }
      case 'hurt': RS.hurt(); setHp(v.hp); pop(...vesselAt(), `−${v.n}`); if (!CALM) $('.bt', ui).animate([{ transform: 'none' }, { transform: 'translate(-9px,4px)' }, { transform: 'translate(8px,-4px)' }, { transform: 'translate(-5px,2px)' }, { transform: 'none' }], { duration: 340 }); await wait(420); break;
      case 'rise': pop(mid()[0], mid()[1] + BD.m.ch * .3, `攻め ＋${v.n}`, 'font-size:22px'); await wait(260); break;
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
  if (B.key === 'b1' && S.calm === 1 && tut < 0 && !G.seen.two && S.plays < 3) setTip('two', '風と土は、横に払う。次の乱れは6。2×3でも、3×2でも');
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
  F = []; RT.beginTurn(S, F); RS.turn(); $$('.corner', ui).forEach(c => c.classList.remove('done')); D.hand = D.hand.slice(); await run(F); busy = false; if (S.over) return finish(); paint();
}
function finish() {
  RS.hum(null); const win = S.over === 1; say(''); G.st.turn += S.turn; G.st.calm += S.calm; G.st.ring += S.st.ring; const lost = !win; if (win) RS.win(); else RS.lose();
  const before = Math.max(0, S.hp), heal = win ? Math.min(G.max, before + 10) : 0;
  setTimeout(() => { if (mode !== 'battle') return; const d = document.createElement('div'); d.className = 'ovl'; d.innerHTML = `<div style="text-align:center"><h2>${win ? B.done : '器が、砕けた'}</h2><p style="margin:0 auto;max-width:28em">${win ? `${S.turn}手番。${S.calm}体の混沌のうち、${S.tune}体を調律しました。${heal > before ? `器が${heal - before}癒えます。` : ''}` : '欠けらを集めて、この戦いの始めからやり直せます。'}</p><div class="row"><button type="button" class="btn pri" id="nx">${win ? '先へ進む' : 'もう一度挑む'}</button>${lost ? '<button type="button" class="btn" id="ttl">タイトルへ</button>' : ''}</div></div>`; stage.append(d);
    $('#nx').onclick = () => { d.remove(); if (win) { G.hp = heal; next(); } else { G.hp = G.max; go(G.i); } }; if (lost) $('#ttl').onclick = () => { d.remove(); title(); }; $('#nx').focus({ preventScroll: true }); }, CALM ? 30 : 700);
}
function help() { const d = document.createElement('div'); d.className = 'ovl'; d.innerHTML = `<div><h2>あそびかた</h2><ul><li><b>重ねる（合成）</b>手札を同じ元素の座に重ねると、力が足されます。9で真理。一手番に三枚まで。</li><li><b>払う（対消滅）</b>向かい合う座どうしをぶつけると、力のかけ算だけ混沌の乱れが鎮まります。縦と横、それぞれ一手番に一度。</li><li><b>調律</b>乱れをぴったり0にすると、札も手数も戻って、もう一手番つづけられます。</li><li><b>攻め</b>手番の終わりに残った混沌が攻めてきます。反対の元素の座が受け止め、余りが器を傷つけます。現れたばかりの混沌は攻めません。</li><li><b>律</b>四隅の技。条件がそろうと、ひとりでに鳴ります。一手番に一度ずつ。</li></ul><div class="row"><button type="button" class="btn pri" id="cl">閉じる</button><button type="button" class="btn" id="qt">タイトルへ</button></div></div>`; stage.append(d); $('#cl', d).onclick = () => d.remove(); $('#qt', d).onclick = () => { d.remove(); mode = ''; busy = false; title(); }; }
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
  if (sw && e.pointerId === sw.p) { const w = sw; sw = null; if (!w.done && !busy && mode === 'battle' && w.from === 'c' && Math.hypot(e.clientX - w.x, e.clientY - w.y) < 10) { const c = +w.c.dataset.c, s = S.sk[c]; say(s ? `${CORNER[c]}の隅：${whenText(s, c)}${whatText(s, c)}${S.rung[c] ? '（この手番は鳴った）' : ''}` : `${CORNER[c]}の隅。${CSEAT[c]}のとなり。律を置ける場所`, true); } }
};
addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('keydown', e => { if (mode !== 'battle' || busy || $('.ovl', stage) || e.metaKey || e.ctrlKey) return; const k = e.key, to = sel != null ? ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(k) : -1; if (to >= 0) { e.preventDefault(); const id = sel; clearCan(); return useCard(id, to, cardPos(id)); } if (/^[1-9]$/.test(k) && S.hand[k - 1]) tapCard(S.hand[k - 1].id); else if (k === 'v' || k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); sweep(0); } else if (k === 'h' || k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); sweep(1); } else if (k === 'z') $('#undo').click(); });

/* ── 世界図（見本の終わり） ── */
function map() {
  RS.hum(null); RS.win(); const s = G.st, big = ['', '熾野', '澪の海', '翔ける原', '累ねの峡'];
  const ld = (e, st) => { const L = LANDS[e]; return `<div class="cell land ${e === 0 ? 'lit' : 'dim'}" style="${st.slice(7, -1)};background-image:url(art/${e === 0 ? 'hi-q' : L.k}-c.jpg)">${L.n}</div>`; };
  screen('map', `<div class="sheet"><div><h2>熾野の音が、もどった</h2><p>残るのは三つの国と、まんなかに座る師。ここまでが、遊べる見本です。</p><div class="world">${boardHTML((c, st) => `<div class="cell corner ${G.sk[c] ? 'has' : ''}" ${st}>${G.sk[c] ? ritsu(G.sk[c]) : CORNER[c]}</div>`, ld, st => `<div class="cell land dim" style="${st.slice(7, -1)};background-image:url(art/utsuro-c.jpg)">空の座</div>`).replace('class="bw"', '')}</div>
   <div class="stats"><span><b>${s.tune}／${s.calm}</b>調律した混沌</span><span><b>${s.big}</b>いちばん大きな払い</span><span><b>${s.turn}</b>手番</span></div><div class="row"><button type="button" class="btn pri" id="read">つづきの構想を読む</button><button type="button" class="btn" id="re">もう一度はじめから</button></div></div></div>`, 'veil');
  BD.hide(); $('#read').onclick = () => { document.documentElement.classList.remove('playing'); $('#plan').scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' }); }; $('#re').onclick = newTrip;
}
window.RITSU = { get S() { return S; }, get G() { return G; }, get busy() { return busy; }, get mode() { return mode; }, go: i => go(i), title, newTrip, ritsu, useCard, sweep, endTurn };
title();
}
