// 鏡渡り：画面・操作・旅の流れ。きまりは engine.js、練習の局面は lessons.js、音は audio.js
{
  'use strict';
  const K = window.KG, A = window.KS, L = window.KL, $ = s => document.querySelector(s), body = document.body;
  const N = ['火', '水', '風', '土'], TN = ['雫', '輝石', '光核', '真理'], SP = { hikari: ['光', 4], yami: ['闇', 5], muku: ['無垢', 6] };
  const FORM = { chiri: '散りの陣', katayori: '偏りの陣', shima: '縞の陣', hashira: '柱の陣', tate: '盾の陣', core: '混沌の核', flip: '裏返しの鏡', mirror: '鏡の自分' };
  const BOSS = {
    core: '<p>奥に、大きな<b>核の札</b>が構えています。核を消せば、まわりが残っていても陣はすべて崩れます。</p><p>核より大きく育てて吸い込むか、反対の元素で少しずつ削ってください。減らした力は、次の手番にも戻りません。</p>',
    flip: '<p>手番が終わるたびに、残った札が<b>すべて反対の元素</b>に変わります。火は水に、風は土に。</p><p>この手番では吸えない札も、次の手番には吸えるようになります。</p>',
    mirror: '<p>いまの手札すべての反対が、<b>同じ力で</b>並びます。<b>鏡</b>のしるしの札が、映ったあなたです。</p><p>これが最後の戦いです。</p>'
  };
  const SPT = { hikari: ['踏むと、力が二倍', '走る途中で踏むと、まず力が二倍になります。'], yami: ['踏むと、反対の元素に', '火で踏めば水になり、そこから先の水を吸えます。'], muku: ['だれでも通れる橋', '重ねた札の力を 0 にして、どの元素も通れるようにします。'] };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const field = $('#field'), hand = $('#hand'), near = $('#near'), line = $('#line'), over = $('#over'), title = $('#title'), spBox = $('#sp');

  // ---- 保存
  const KEY = 'kagami.v1'; let store = { v: 1, run: null, rec: { clears: [], deep: 1, far: null }, met: {}, tut: false, snd: true };
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) store = Object.assign(store, d, { rec: Object.assign(store.rec, d.rec) }); } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { } };

  let S = K.fresh(1), mode = 'title', busy = false, sel = 0, path = [], past = [], drag = null, placing = '', aim = null, les = null;
  const active = () => (mode === 'play' || mode === 'lesson') && !busy && over.hidden && title.hidden;

  // ---- 札
  const face = (e, p, dark) => `<img alt="" src="cards/${dark ? 'm' : 'c'}${e}${K.tier(p)}.jpg" draggable="false"><b>${p}</b><i>${N[e]}</i>`;
  const spFace = k => `<img alt="" src="cards/s${SP[k][1]}.jpg" draggable="false"><i>${SP[k][0]}</i>`;
  const cardEl = (e, p, dark) => `<span class="card ${dark ? 'mir' : 'own'} e${e}" role="img" aria-label="${N[e]}の札、力${p}">${face(e, p, dark)}</span>`;
  for (const w of 'cm') for (let e = 0; e < 4; e++) for (let t = 1; t < 5; t++) new Image().src = `cards/${w}${e}${t}.jpg`;

  // ---- 場
  const geo = () => { const w = field.clientWidth, H = field.clientHeight, g = Math.max(6, w * .016), cw = (w - g * 3) / 4, ch = Math.min((H - g * 3) / 4, cw * 1.5); return { w, H, g, cw, ch }; };
  const at = (c, y, G = geo()) => ({ x: c * (G.cw + G.g), y: G.H - (y + 1) * G.ch - y * G.g });
  const els = new Map(), cellHtml = x => x.pure ? `${spFace('muku')}<b>0</b><u></u>` : `${face(x.e, x.q, true)}${x.mk ? `<span class="tag ${x.mk}">${x.mk === 'L' ? '光' : '闇'}</span>` : x.core ? '<span class="tag">核</span>' : x.sh ? `<span class="tag ${x.sh > 1 ? 'M">鏡' : 'S">影'}</span>` : ''}<u></u>`;
  const cellCls = x => `card mir ${x.pure ? 'muku' : 'e' + x.e}${x.core ? ' core' : ''}`, sig = x => [x.e, x.q, x.mk, x.pure].join();
  function drawField() {
    const G = geo(), live = new Set(), more = $('#more').children;
    S.cols.forEach((col, c) => {
      col.forEach((x, y) => {
        if (y >= K.VIS) return; live.add(x.id); let d = els.get(x.id); const P = at(c, y, G);
        if (!d) { d = document.createElement('div'); d.style.transform = `translate(${P.x}px,${P.y - G.ch * .6}px)`; d.style.opacity = 0; d.className = cellCls(x); field.append(d); els.set(x.id, d); d.offsetWidth; }
        d.style.width = G.cw + 'px'; d.style.height = G.ch + 'px'; d.style.transform = `translate(${P.x}px,${P.y}px)`; d.style.opacity = '';
        if (d.dataset.s !== sig(x)) { d.dataset.s = sig(x); d.className = cellCls(x); d.innerHTML = cellHtml(x); } d.dataset.c = c; d.dataset.y = y;
      });
      const core = col.findIndex(x => x.core); more[c].textContent = col.length > K.VIS ? (core >= K.VIS ? `奥に核 ${col[core].q}` : `奥に${col.length - K.VIS}枚`) : '';
    });
    for (const [id, d] of els) if (!live.has(id)) { d.remove(); els.delete(id); }
  }
  function wipe() { for (const d of els.values()) d.remove(); els.clear(); }
  function drawHand() {
    hand.innerHTML = Array.from({ length: K.MAX }, (_, i) => { const a = S.hand[i]; if (!a) return '<span class="slot"></span>'; const off = a.used || a.p <= 0, up = K.gain(a); return `<button type="button" id="h${i}" data-i="${i}" class="card own e${a.e}${i === sel && !off && !placing ? ' on' : ''}${off ? ' off' : ''}" aria-pressed="${i === sel}" aria-label="${N[a.e]}の札、力${a.p}${off ? '、この手番は使い終わり' : ''}">${face(a.e, a.p, false)}${a.p <= 0 ? '<s>散</s>' : a.used ? '<s>済</s>' : ''}${up ? `<em>＋${up}</em>` : ''}</button>`; }).join('');
    spBox.innerHTML = (mode === 'lesson' ? (les.sp || []) : S.own).map(k => `<button type="button" data-k="${k}" id="sp-${k}" class="card own ${k}${placing === k ? ' on' : ''}${S.sp.includes(k) ? '' : ' off'}" aria-label="${SP[k][0]}の札${S.sp.includes(k) ? '' : '、使い終わり'}">${spFace(k)}</button>`).join('');
  }
  // 選びの印だけを付け替える。指が触れているあいだに札を作り直すと、触れた先が消えて、次のタップが効かなくなる
  const mark = () => { for (const b of hand.querySelectorAll('button')) { const on = +b.dataset.i === sel; b.classList.toggle('on', on && !placing && !b.classList.contains('off')); b.setAttribute('aria-pressed', on); } for (const b of spBox.children) b.classList.toggle('on', b.dataset.k === placing); };
  const nextCells = () => { const q = path[path.length - 1], t = path.length ? K.trace(S, sel, path) : null; if (t && t.ended) return []; return (q ? [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => ({ c: q.c + d[0], y: q.y + d[1] })) : [0, 1, 2, 3].map(c => ({ c, y: 0 }))).filter(z => z.c >= 0 && z.c < 4 && z.y >= 0 && K.trace(S, sel, [...path, z]).ok); };
  function paint() {                           // 道・歩ける札・数字
    const a = S.hand[sel], t = path.length ? K.trace(S, sel, path) : null, live = a && !a.used && a.p > 0 && active(), put = placing && active();
    const nx = live && !put ? nextCells() : [], next = new Set(nx.map(q => q.c + ',' + q.y));
    for (const d of els.values()) {
      const c = +d.dataset.c, y = +d.dataset.y, k = c + ',' + y, n = path.findIndex(q => q.c === c && q.y === y), ok = put ? K.canPlace(S, placing, c, y) : next.has(k);
      d.classList.toggle('can', ok); d.classList.toggle('hit', n >= 0); d.classList.toggle('aim', !!(put && aim && aim.c === c && aim.y === y && ok)); d.classList.toggle('dim', (!!live || !!put) && n < 0 && !ok);
      const u = d.querySelector('u'); if (u) u.textContent = n >= 0 && t && t.steps[n] ? (t.steps[n].p > 0 ? t.steps[n].p : '散') : '';
    }
    const G = geo(), mid = q => { const P = at(q.c, q.y, G); return [P.x + G.cw / 2, P.y + G.ch / 2]; }; let pts = path.map(mid); if (pts.length) pts.unshift([pts[0][0], G.H + 26]);
    let svg = pts.length ? `<polyline points="${pts.map(p => p.join()).join(' ')}"/>` : ''; const h = !path.length && active() && hintNow();
    if (h && (h.path || h.k)) { const q = h.k ? [h] : h.path, from = (h.k ? $('#sp-' + h.k) : $('#h' + h.i)).getBoundingClientRect(), f = field.getBoundingClientRect(); pts = [[from.left + from.width / 2 - f.left, from.top - f.top], ...(h.k ? [] : [[mid(q[0])[0], G.H + 10]]), ...q.map(mid)]; const a0 = pts[0], a1 = pts[1], yy = near.getBoundingClientRect().top - f.top, m = [a0[0] + (a1[0] - a0[0]) * Math.max(0, Math.min(1, (yy - a0[1]) / (a1[1] - a0[1]))), yy]; svg += `<polyline class="hint ink" points="${a0.join()} ${m.join()}"/><polyline class="hint" points="${[m, ...pts.slice(1)].map(p => p.join()).join(' ')}"/>${calm ? '' : `<circle r="11"><animateMotion dur="${1.1 + .35 * pts.length}s" repeatCount="indefinite" path="M${pts.map(p => p.join(' ')).join('L')}"/></circle>`}`; }
    $('#trail').innerHTML = svg;
    const B = K.bite(S), D = K.clear(S), dead = B >= S.hp && mode === 'play'; $('#end').classList.toggle('dead', dead && !D); $('#hp').textContent = S.hp; $('#hpbar').style.width = S.hp / K.HP * 100 + '%';
    $('#end').innerHTML = `手番を終える<small>${B && !D && !(les && !les.end) ? (dead ? `器 −${B} で砕けます` : `器に −${B}`) : ''}</small>`; if (dead && sure === now()) $('#end').innerHTML = '器が砕けます<small>もう一度で終える</small>'; $('#end').disabled = !active() || (mode === 'lesson' && !les.end); $('#undo').disabled = !active() || !past.length;
    $('#where').textContent = mode === 'lesson' ? '練習' : `${S.battle + 1}戦目　${FORM[S.form] || ''}　${S.round}手番`;
    if (!active()) return;
    if (put) line.textContent = `${SP[placing][0]}を重ねる札を選んでください`;
    else if (t && t.steps.length) line.innerHTML = `<b>${N[a.e]} ${a.p}</b>${t.steps.map(s => `${s.light ? '<span>×2</span>' : ''}${s.dark ? `<span>${N[s.e]}に</span>` : ''}${s.kind === 'pass' ? '' : `<span class="${s.kind}">${s.kind === 'merge' ? '＋' : '−'}${s.q}</span>`}`).join('')}<b>＝ ${t.p > 0 ? t.p : '散る'}</b>`;
    else if (h && (h.path || h.k)) line.textContent = ''; else if (les && hintNow() && hintNow().end) line.textContent = '「手番を終える」を押してください'; else if (live) line.textContent = nx.length ? `${N[a.e]} ${a.p} を、白い枠の札へ` : `${N[a.e]} ${a.p} は、いま入れる札がありません`;
    else line.textContent = K.stuck(S) ? `渡れる札がありません${les && !les.end ? '' : '。手番を終えてください'}` : '次の札を選んでください';
  }
  function drawTrip() { $('#trip').innerHTML = Array.from({ length: K.BATTLES }, (_, i) => `<i class="${i % 4 === 3 ? 'boss ' : ''}${mode === 'lesson' ? '' : i < S.battle ? 'past' : i === S.battle ? 'now' : ''}"></i>`).join(''); $('#trip').setAttribute('aria-label', `十二戦のうち${S.battle + 1}戦目`); $('#left').innerHTML = mode === 'lesson' ? '' : `<h2>${S.battle + 1}戦目<br>${FORM[S.form] || ''}</h2>${S.boss ? BOSS[S.boss] : `<p><b>影</b>のしるしの札は、これまでに選んだ札の反対です。</p>`}`; }
  const horizon = () => body.style.setProperty('--hz', near.getBoundingClientRect().top + 'px');
  const draw = () => { drawField(); drawHand(); drawTrip(); paint(); };

  // ---- 指
  const cellAt = (x, y, loose) => { const r = field.getBoundingClientRect(), G = geo(), px = x - r.left, py = r.bottom - y, c = Math.floor(px / (G.cw + G.g)), v = Math.floor(py / (G.ch + G.g)); if (c < 0 || c > 3 || v < 0 || v > 3) return null; const fx = (px - c * (G.cw + G.g)) / G.cw, fy = (py - v * (G.ch + G.g)) / G.ch, m = loose ? 0 : .12; return fx >= m && fx <= 1 - m && fy >= m && fy <= 1 - m ? { c, y: v } : null; };
  let whyT = 0, sure = ''; const now = () => [S.battle, S.round, S.hp, S.sp, S.hand.map(h => +h.used)].join(); const WHY = { deaf: (e, x) => `${N[e]}は、${N[x.e]}を通れません`, big: (e, x, p) => `${N[x.e]} ${x.q} を吸うには、力が足りません（いま ${p}）` };
  const say = s => { const w = $('#why'); w.textContent = s; w.classList.remove('fx'); void w.offsetWidth; w.classList.add('fx'); whyT = Date.now() + 600; };
  function touch(q) {
    if (!q) return; const z = path[path.length - 1]; if (z && z.c === q.c && z.y === q.y) return;
    const b = path[path.length - 2]; if (b && b.c === q.c && b.y === q.y) { path.pop(); paint(); return; }
    const t = K.trace(S, sel, [...path, q]);
    if (t.ok) { path.push(q); A.touch(t.e, path.length - 1); paint(); }
    else if (WHY[t.why] && Date.now() > whyT) { const x = S.cols[q.c][q.y], n = path.length ? K.trace(S, sel, path) : S.hand[sel]; say(WHY[t.why](x.mk === 'D' ? K.opp(n.e) : n.e, x, x.mk === 'L' ? n.p * 2 : n.p)); }
  }
  const pick = i => { const a = S.hand[i]; if (!a || a.used || a.p <= 0) return false; sel = i; path = []; placing = ''; mark(); paint(); return true; };
  function put(k, q) { if (!q || !K.canPlace(S, k, q.c, q.y)) { if (q) say(k === 'muku' && S.cols[q.c][q.y] && S.cols[q.c][q.y].core ? '核には、無垢を重ねられません' : 'そこには重ねられません'); return false; } past.push(K.clone(S)); K.place(S, k, q.c, q.y); placing = ''; aim = null; A.put(); k === 'hikari' ? A.light() : k === 'yami' ? A.dark() : A.pure(); acted({ k, c: q.c, y: q.y }); keep(); draw(); return true; }
  document.addEventListener('pointerdown', e => {
    if (!active() || e.button || drag || inBtn(e)) return; const h = e.target.closest('#hand [data-i]'), s = e.target.closest('#sp [data-k]'), f = field.contains(e.target);
    if (!h && !s && !f) return; A.wake();
    if (s) { const k = s.dataset.k; if (!S.sp.includes(k)) return; e.preventDefault(); path = []; const was = placing === k; placing = k; drag = { id: e.pointerId, kind: 'sp', k, x0: e.clientX, y0: e.clientY, was }; const d = drag.el = document.createElement('div'); d.className = `card own carry ${k}`; d.innerHTML = spFace(k); d.style.display = 'none'; body.append(d); mark(); paint(); return; }
    if (f && placing) { const q = cellAt(e.clientX, e.clientY, 1); if (q) { e.preventDefault(); put(placing, q); } return; }
    const c = f ? cellAt(e.clientX, e.clientY) : null; if (h) { if (!pick(+h.dataset.i)) return; } else { const a = S.hand[sel]; if (!c) return; if (!a || a.used || a.p <= 0) { say('先に、下の札を選んでください'); return; } }
    e.preventDefault(); drag = { id: e.pointerId, kind: 'run', x: e.clientX, y: e.clientY }; if (c) touch(c);
  });
  document.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.kind === 'sp') { if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return; drag.moved = true; drag.el.style.display = ''; drag.el.style.transform = `translate(${e.clientX - 28}px,${e.clientY - 62}px)`; aim = cellAt(e.clientX, e.clientY - 20, 1); paint(); return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 9)); for (let k = 1; k <= n; k++) touch(cellAt(drag.x + dx * k / n, drag.y + dy * k / n)); drag.x = e.clientX; drag.y = e.clientY;
  });
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null;
    if (d.kind === 'sp') { d.el.remove(); if (d.moved) { const q = e.type === 'pointerup' && aim; aim = null; if (!q || !put(d.k, q)) { placing = ''; mark(); paint(); } } else if (d.was) { placing = ''; mark(); paint(); } return; }
    if (path.length && e.type === 'pointerup' && e.clientY < near.getBoundingClientRect().top + 26) go(); else { path = []; paint(); }
  };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
  // 指で触れた既定の動きを止めると、場の中のボタン（練習の「次へ」）まで押せなくなるので、ボタンは除く
  const inBtn = e => e.target.closest('#say button'); for (const z of [field, hand, spBox]) z.addEventListener('touchstart', e => { if (!inBtn(e)) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', e => {
    if (!active() || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key, dir = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k];
    if (/^[1-6]$/.test(k)) pick(+k - 1); else if (k === 'Enter' && path.length) { e.preventDefault(); go(); } else if (k === 'Escape') { path = []; placing = ''; mark(); paint(); } else if (k === 'z') $('#undo').click(); else if (k === 'e') $('#end').click();
    else if (dir) { e.preventDefault(); const q = path[path.length - 1]; if (!q) { const o = K.options(S, sel); if (o.length) touch({ c: o[0], y: 0 }); } else { const t = { c: q.c + dir[0], y: q.y + dir[1] }; if (path.length === 1 && dir[0] && !K.trace(S, sel, [...path, t]).ok) { const o = K.options(S, sel), j = o.indexOf(q.c) + dir[0]; if (o[j] !== undefined) { path = []; touch({ c: o[j], y: 0 }); } } else if (t.c >= 0 && t.c < 4 && t.y >= 0) touch(t); } }
  });

  // ---- 渡る
  const sumUp = t => { if (mode !== 'play') return; S.st.moves++; S.st.best = Math.max(S.st.best, t.steps.length); S.st.max = Math.max(S.st.max, ...t.steps.map(s => s.p)); };
  const nextSel = () => { if (S.hand[sel] && K.options(S, sel).length) return; const j = S.hand.findIndex((h, i) => K.options(S, i).length); if (j >= 0) sel = j; };
  async function go() {
    const i = sel, a = S.hand[i], P = path, t = K.trace(S, i, P); if (!t.ok) { path = []; paint(); return; }
    busy = true; past.push(K.clone(S)); paint(); A.run(); const G = geo(), fr = field.getBoundingClientRect(), hr = $('#h' + i).getBoundingClientRect(), sc = hr.width / G.cw;
    const g = document.createElement('div'); g.className = `card own ghost e${a.e}`; g.style.cssText = `width:${G.cw}px;height:${G.ch}px;transform-origin:0 0`; g.innerHTML = face(a.e, a.p, false); field.append(g); $('#h' + i).style.visibility = 'hidden';
    const home = `translate(${hr.left - fr.left}px,${hr.top - fr.top}px) scale(${sc},${hr.height / G.ch})`, D = Math.max(95, 190 - t.steps.length * 9); let from = home, e = a.e;
    for (let k = 0; k < t.steps.length; k++) {
      const s = t.steps[k], Q = at(s.c, s.y, G), to = `translate(${Q.x}px,${Q.y}px)`, o = S.cols[s.c][s.y], x = els.get(o.id);
      if (!calm) { g.animate([{ transform: from }, { transform: to }], { duration: k ? D : 240, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); await wait(k ? D : 240); } else g.style.transform = to; from = to;
      if (s.light) { A.light(); pop(Q.x + G.cw / 2, Q.y + G.ch / 2, '×2', 'merge'); bits(Q.x + G.cw / 2, Q.y + G.ch / 2, 14, ['w', 'e3']); await wait(150); }
      if (s.dark) { A.dark(); if (!calm) { await g.animate([{ scale: '1 1' }, { scale: '0 1', translate: `${G.cw / 2}px 0` }], { duration: 120, fill: 'forwards' }).finished; } g.className = `card own ghost e${s.e}`; if (!calm) { await g.animate([{ scale: '0 1', translate: `${G.cw / 2}px 0` }, { scale: '1 1', translate: '0 0' }], { duration: 140, fill: 'forwards' }).finished; } }
      e = s.e; if (s.kind === 'pass') A.pure(); else A.step(e, k, s.kind); g.innerHTML = face(e, Math.max(0, s.p), false);
      if (s.kind !== 'pass') { pop(Q.x + G.cw / 2, Q.y + G.ch / 2, (s.kind === 'merge' ? '＋' : '−') + s.q); bits(Q.x + G.cw / 2, Q.y + G.ch / 2, s.kind === 'anni' ? 12 : 5, s.kind === 'anni' ? ['e' + e, 'e' + (e ^ 1)] : ['e' + e]); }
      if (s.left) { const y = { ...o, q: s.left }; delete y.mk; x.className = cellCls(y); x.innerHTML = cellHtml(y); x.dataset.s = sig(y); } else x.style.opacity = 0;
      if (!calm && s.p > 0) g.animate([{ filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }], { duration: 180 });
      await wait(34);
    }
    await wait(120);
    if (!calm) { if (t.p <= 0) await g.animate([{ opacity: 1 }, { opacity: 0, transform: from + ' scale(1.35)' }], { duration: 300 }).finished; else await g.animate([{ transform: from }, { transform: home }], { duration: 300, easing: 'cubic-bezier(.4,0,.1,1)', fill: 'forwards' }).finished; }
    g.remove(); K.walk(S, i, P); sumUp(t); path = []; nextSel(); busy = false; acted({ i, path: P }); const end = mode === 'play' && K.clear(S); if (end) busy = true; else keep(); draw(); if (end) await won(); else if (mode === 'lesson') judge();
  }
  function pop(x, y, s) { const d = document.createElement('div'); d.className = 'pop'; d.style.transform = `translate(${x}px,${y}px)`; d.textContent = s; field.append(d); setTimeout(() => d.remove(), 800); }
  function bits(x, y, n, cl) { if (!calm) for (let k = 0; k < n; k++) { const q = document.createElement('div'); q.className = `bit ${cl[k % cl.length]}`; field.append(q); const r = Math.random() * 6.28, l = 30 + Math.random() * 60; q.animate([{ transform: `translate(${x}px,${y}px) rotate(0)`, opacity: 1 }, { transform: `translate(${x + Math.cos(r) * l}px,${y + Math.sin(r) * l}px) rotate(${r * 90}deg) scale(.2)`, opacity: 0 }], { duration: 420 + Math.random() * 260, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => q.remove(); } }
  async function endTurn() {
    if (!active() || (mode === 'lesson' && !les.end)) return; if (mode === 'play' && sure !== now() && K.bite(S) >= S.hp && !K.stuck(S)) { sure = now(); paint(); return; } sure = ''; busy = true; path = []; placing = ''; const d = K.bite(S); drawHand(); paint();
    if (d) { A.bite(); for (const c of S.cols) if (c[0] && c[0].q && !calm) els.get(c[0].id).animate([{ translate: '0 0' }, { translate: '0 26px' }, { translate: '0 0' }], { duration: 380, easing: 'ease-out' }); pop(0, field.clientHeight - 6, ''); if (!calm) $('#hpbox').animate([{ translate: '0' }, { translate: '-5px' }, { translate: '4px' }, { translate: '0' }], { duration: 300, delay: 120 }); await wait(380); }
    const flip = S.boss === 'flip'; K.endRound(S); if (mode === 'play') S.st.rounds++; past = []; acted({ end: 1 });
    if (flip && S.hp > 0) { A.flip(); $('#hp').textContent = S.hp; if (!calm) await Promise.all(S.cols.flatMap((c, i) => c.slice(0, K.VIS).map(async (x, y) => { const el = els.get(x.id); if (!el) return; await wait(i * 50 + y * 40); await el.animate([{ rotate: 'y 0deg' }, { rotate: 'y 90deg' }], { duration: 150 }).finished; el.className = cellCls(x); el.innerHTML = cellHtml(x); el.dataset.s = sig(x); await el.animate([{ rotate: 'y 90deg' }, { rotate: 'y 0deg' }], { duration: 170 }).finished; }))); }
    sel = 0; nextSel(); busy = false; if (S.hp <= 0 && mode === 'play') { busy = true; draw(); lost(); return; } keep(); draw(); if (mode === 'lesson') judge();
  }
  $('#end').onclick = endTurn; $('#undo').onclick = () => { if (!active() || !past.length) return; S = past.pop(); path = []; placing = ''; if (les) { les.n = Math.max(0, les.n - 1); les.tell(); } keep(); nextSel(); draw(); };

  // ---- 旅
  const keep = (phase, more) => { if (mode !== 'play') return; store.run = Object.assign(store.run || {}, { S: K.clone(S) }, phase ? { phase } : null, more); save(); };
  const show = (html, night) => { over.className = night ? 'night' : ''; over.innerHTML = `<div class="box">${html}</div>`; over.hidden = false; over.scrollTop = 0; }, hide = () => { over.hidden = true; over.innerHTML = ''; };
  const party = g => `<div class="six">${S.hand.map((a, i) => `<div>${cardEl(a.e, a.b, false)}${g ? (g[i] ? `<b>＋${g[i]}</b>` : '−') : TN[K.tier(a.b) - 1]}</div>`).join('')}</div>`;
  const song = () => A.song(S.boss === 'mirror' ? 'd' : S.battle < 4 ? 'a' : S.battle < 8 ? 'b' : 'c');
  function begin(deep) { mode = 'play'; S = K.fresh(Math.random() * 1e9 | 0, deep); store.run = null; deal(); }
  function deal() { mode = 'play'; K.deal(S); keep('battle', { ck: K.clone(S), g: null, fail: 0 }); enter(true); }
  function enter(fresh) {
    mode = 'play'; les = null; unsay(); title.hidden = true; hide(); body.classList.add('play'); path = []; past = []; placing = ''; sel = 0; busy = false; wipe(); horizon(); nextSel(); draw(); song();
    if (fresh && S.boss) { A.gong(); const m = S.hand; show(`<h3>${S.battle + 1}戦目　${FORM[S.boss]}</h3>${S.boss === 'core' ? (x => `<div class="icon"><span class="card mir e${x.e} core">${face(x.e, x.q, true)}</span></div>`)(S.cols.flat().find(x => x.core)) : S.boss === 'flip' ? `<div class="icon">${cardEl(0, 9, true)}<b>⇄</b>${cardEl(1, 9, true)}<span></span>${cardEl(2, 9, true)}<b>⇄</b>${cardEl(3, 9, true)}</div>` : `<div class="six">${m.map(a => cardEl(a.e, a.b, false)).join('')}</div><span class="mirror"></span><div class="six">${m.map(a => cardEl(a.e ^ 1, a.b, true)).join('')}</div>`}${BOSS[S.boss]}<button type="button" class="go" id="ok">挑む</button>`, 1); $('#ok').onclick = () => { hide(); draw(); }; }
    else if (fresh) { const b = $('#banner'); b.innerHTML = `<b>${S.battle + 1}戦目</b><span>${FORM[S.form]}</span>`; b.classList.remove('fx'); void b.offsetWidth; b.classList.add('fx'); }
  }
  async function won() {
    busy = true; store.met.won = 1; paint(); const left = [...els.values()]; if (S.boss === 'core') { A.shatter(); left.forEach((d, i) => { if (!calm) d.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .4, rotate: `${i % 2 ? 18 : -18}deg` }], { duration: 420, delay: i * 35, fill: 'forwards' }); }); await wait(500 + left.length * 35); }
    if (S.battle === K.BATTLES - 1) return ending(); A.win(); await wait(420); const g = K.grow(S); keep('reward', { g }); reward();
  }
  function reward() {
    mode = 'play'; busy = true; const g = store.run.g || [], O = K.offers(S), full = S.hand.length >= K.MAX;
    show(`<h3>${S.battle + 1}戦目を渡りきりました</h3><p>${g.some(Boolean) ? '始めより育って戻った札が、強くなりました。' : '今回は、始めより育って戻った札はありませんでした。'}器は ${K.HEAL} 戻って <b>${S.hp}</b> です。</p>${party(g)}<h4>次の札を一枚選んでください</h4><p>札は手に入り、その反対の札が、これからの敵の陣に加わります。${full ? '手札は六枚なので、同じ元素の札に重ねます。' : ''}</p>
      <div class="off3">${O.map((o, i) => `<button type="button" class="offer" id="of${i}">${cardEl(o.e, o.q, false)}<span class="mirror"></span>${cardEl(o.e ^ 1, o.q, true)}<small><strong>${N[o.e]} ${o.q} を得る</strong>敵に ${N[o.e ^ 1]} ${o.q}</small></button>`).join('')}</div><button type="button" class="sub" id="rest">札を取らずに、器を ${K.REST} 直す</button>`);
    O.forEach((o, i) => $('#of' + i).onclick = () => { A.pick(o.e); const same = S.hand.map((a, j) => [a, j]).filter(([a]) => a.e === o.e); if (!same.length && !full) return taken(o, -1); dest(o, same, full); });
    $('#rest').onclick = () => { A.put(); K.rest(S); onward(); };
  }
  function dest(o, same, full) {
    show(`<h3>${N[o.e]} ${o.q} を、どうしますか</h3><p>重ねると合成になり、一枚の強い札に育ちます。新しい一枚にすると、ひと手番に走れる回数が増えます。</p><div class="off3">${full ? '' : `<button type="button" class="offer" id="d-1">${cardEl(o.e, o.q, false)}<small><strong>新しい一枚</strong>手札が${S.hand.length + 1}枚に</small></button>`}${same.map(([a, j]) => `<button type="button" class="offer" id="d${j}">${cardEl(a.e, a.b + o.q, false)}<small><strong>${N[a.e]} ${a.b} に重ねる</strong>力 ${a.b + o.q} に</small></button>`).join('')}</div><button type="button" class="sub" id="back">選び直す</button>`);
    for (const j of [-1, ...same.map(s => s[1])]) if ($('#d' + CSS.escape(j))) $('#d' + CSS.escape(j)).onclick = () => taken(o, j); $('#back').onclick = reward;
  }
  function taken(o, j) { if (!K.take(S, o, j)) return; A.pick(o.e); onward(); }
  function onward() { if (S.battle === 3 || S.battle === 7) { keep('power'); power(); } else { S.battle++; deal(); } }
  function power() {
    mode = 'play'; busy = true; const c = Object.keys(SP).filter(k => !S.own.includes(k)); show(`<h3>道を作り変える札を、一枚選んでください</h3><p>一戦に一度だけ、陣の好きな札の上に重ねられます。この旅のあいだ、ずっと使えます。</p><div class="off3" style="grid-template-columns:repeat(${c.length},minmax(0,1fr))">${c.map(k => `<button type="button" class="offer" id="p-${k}"><span class="card own ${k}">${spFace(k)}</span><small><strong>${SPT[k][0]}</strong>${SPT[k][1]}</small></button>`).join('')}</div>`);
    for (const k of c) $('#p-' + k).onclick = () => { A.put(); S.own.push(k); S.battle++; K.deal(S); keep('battle', { ck: K.clone(S), fail: 0 }); const R = S; if (store.met[k]) return enter(true); store.met[k] = 1; save(); lesson(L[k], () => { S = R; enter(true); }); };
  }
  function lost() { A.lose(); store.rec.far = far(); keep('lost'); const hp = K.again(store.run.ck.hp, store.run.fail); show(`<h3>器が砕けました</h3><p>${S.battle + 1}戦目「${FORM[S.form]}」、${S.round - 1}手番目でした。手番の終わりに、手前へ小さな札が並ぶように渡ると、傷が浅くなります。</p>${party()}<div class="btns"><button type="button" class="go" id="re">同じ陣でもう一度<small>器 ${hp} から</small></button><button type="button" class="go" id="re2">並びを変えて挑む<small>器 ${hp} から</small></button></div><button type="button" class="sub" id="ti">題へ戻る</button>`, 1); $('#re').onclick = () => again(hp); $('#re2').onclick = () => again(hp, true); $('#ti').onclick = home; }
  function again(hp, mix) { const n = S.st.redo + 1; S = K.clone(store.run.ck); S.hp = hp || S.hp; S.st.redo = n; if (mix) { S.seed += 7919; K.deal(S); } keep('battle', { ck: K.clone(S), fail: (store.run.fail || 0) + (hp ? 1 : 0) }); enter(false); }
  const far = () => { const f = store.rec.far; return !f || S.deep > f.deep || (S.deep === f.deep && S.battle > f.battle) ? { deep: S.deep, battle: S.battle } : f; };
  async function ending() {
    K.grow(S); const r = { d: new Date().toLocaleDateString('ja-JP'), deep: S.deep, hand: S.hand.map(a => [a.e, a.b]), rounds: S.st.rounds + 12, best: S.st.best, max: S.st.max, redo: S.st.redo, hp: S.hp }; store.rec.clears.unshift(r); store.rec.clears.length = Math.min(30, store.rec.clears.length); const up = S.deep >= store.rec.deep && S.deep < 7; if (up) store.rec.deep = S.deep + 1; store.rec.far = { deep: S.deep, battle: 12 }; store.run = null; save();
    A.shatter(); line.textContent = ''; await wait(500); $('#sky').animate([{ height: 'var(--hz)' }, { height: '0px' }], { duration: calm ? 1 : 2200, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }); A.win(); await wait(900); A.win(); await wait(1200);
    show(`<h3>鏡を渡りきりました</h3><p>鏡の向こうのあなたは、もういません。残ったのは、あなたが育てた${S.hand.length}枚の札です。</p>${party().replace('"six"', `"six big" style="--n:${S.hand.length < 5 ? S.hand.length : 3}"`)}<p>深さ ${r.deep}・${r.rounds}手番・いちばん長い道 ${r.best}枚・いちばん大きな力 ${r.max}・やり直し ${r.redo}回</p>${up ? `<p><b>深さ ${S.deep + 1}</b> の鏡へ進めるようになりました。敵の力が少し増します。</p>` : ''}<button type="button" class="go" id="ti">題へ戻る</button>`); $('#ti').onclick = home;
  }

  // ---- 練習
  let sayEl = null; const unsay = () => { body.classList.remove('les'); if (sayEl) { sayEl.remove(); sayEl = null; } };
  const hintNow = () => { if (!les || !les.hint || les.done) return null; const h = les.hint[les.n]; if (!h) return null; if (h.path && (S.hand[h.i].used || !K.trace(S, h.i, h.path).ok)) return null; if (h.k && !K.canPlace(S, h.k, h.c, h.y)) return null; return h; };
  const acted = m => { if (!les) return; const h = les.hint && les.hint[les.n]; if (h && ((h.end && m.end) || (h.k && h.k === m.k) || (h.path && m.path && h.i === m.i))) les.n++; const q = hintNow(); if (q && q.path) sel = q.i; };
  function lesson(list, done, i = 0) {
    const D = list[i]; les = { ...D, n: 0, list, done: false }; mode = 'lesson'; body.classList.add('les'); title.hidden = true; hide(); body.classList.add('play'); wipe(); horizon();
    const T = K.fresh(1); let id = 1; T.hand = D.hand.map(([e, p]) => ({ e, p, b: p, used: false })); T.cols = D.cols.map(c => c.map(([e, q]) => ({ id: id++, e, q }))); T.sp = (D.sp || []).slice(); S = T; path = []; past = []; placing = ''; busy = false; sel = 0; const h = hintNow(); if (h && h.path) sel = h.i;
    unsay(); body.classList.add('les'); sayEl = document.createElement('div'); sayEl.id = 'say'; les.tell = () => sayEl.innerHTML = `<h3>${D.t}${list.length > 1 ? `<small>${i + 1}／${list.length}</small>` : ''}</h3><p>${D.say}</p>`; les.tell(); field.append(sayEl); les.next = () => i + 1 < list.length ? lesson(list, done, i + 1) : done(); les.again = () => lesson(list, done, i); draw();
  }
  function judge() {
    const ok = les.goal ? les.goal(S) : K.clear(S); if (!ok) { if (!les.end && (S.hand.every(h => h.used || h.p <= 0) || (K.stuck(S) && !S.sp.length)) || S.hp <= 0) { sayEl.innerHTML = `<h3>${les.t}</h3><p>ここで行き止まりです。「一手戻す」で考え直すか、並べ直してください。</p><button type="button" class="go" id="nx">並べ直す</button>`; $('#nx').onclick = les.again; } return; }
    les.done = true; busy = true; A.win(); paint(); line.textContent = ''; sayEl.innerHTML = `<h3>できました</h3><p>${les.ok}</p><button type="button" class="go" id="nx">次へ</button>`; $('#nx').onclick = les.next; $('#nx').focus({ preventScroll: true });
  }
  function tutorial() { A.song('a'); lesson(L.main, () => { store.tut = true; save(); unsay(); const c = cardEl; show(`<h3>あとは、旅の中で</h3><ul class="rule"><li><span class="pic">${c(2, 3) + c(2, 5)}</span><span><strong>育って終えた札は、ずっと強くなる</strong>戦いの始めより力が増えていれば＋1、二倍以上なら＋2。</span></li><li><span class="pic">${c(0, 5) + c(1, 5, 1)}</span><span><strong>札を得ると、その反対が敵に生まれる</strong>勝つたびに一枚選びます。反対の札は、「影」のしるしをつけて敵の陣に並びます。</span></li><li><span class="pic">${c(3, 21) + c(2, 21, 1)}</span><span><strong>十二戦目は、鏡の自分</strong>手札すべての反対が並びます。四戦ごとに、強い主がいます。</span></li></ul><div class="btns"><button type="button" class="go" id="st">${store.run ? '旅のつづきへ' : '旅をはじめる'}</button><button type="button" class="sub" id="ti">題へ戻る</button></div>`); $('#st').onclick = () => store.run ? resume() : begin(1); $('#ti').onclick = home; }); }

  // ---- 題・そのほかの画面
  let deep = store.rec.deep;
  function resume() { const r = store.run; S = K.clone(r.S); mode = 'play'; title.hidden = true; body.classList.add('play'); if (r.phase === 'battle') { if (K.clear(S)) { S = K.clone(r.ck); } enter(false); } else { les = null; unsay(); wipe(); horizon(); drawTrip(); drawHand(); paint(); song(); r.phase === 'reward' ? reward() : r.phase === 'power' ? power() : lost(); } }
  function home() {
    mode = 'title'; les = null; unsay(); hide(); A.song('title'); body.classList.remove('play'); title.hidden = false; for (const a of $('#sky').getAnimations()) a.cancel(); const r = store.run, last = r ? r.S.hand.map(a => [a.e, a.b]) : store.rec.clears[0] ? store.rec.clears[0].hand : [[0, 21], [1, 9], [2, 32], [3, 17], [1, 34], [0, 5]], F = last.length < 6 ? [...last, ...[[0, 21], [1, 34], [2, 32], [3, 17]].slice(0, 6 - last.length)] : last; deep = Math.min(Math.max(1, deep), store.rec.deep);
    const main = r ? `<button type="button" class="go" id="t-go">旅のつづきへ<small>${r.S.battle + 1}戦目・深さ ${r.S.deep}</small></button>` : store.tut ? `<button type="button" class="go" id="t-new">旅をはじめる</button>` : `<button type="button" class="go" id="t-tu">チュートリアルからはじめる<small>指で動かしながら覚えます</small></button>`;
    title.innerHTML = `<div class="up"><h1>鏡渡り</h1><p>札を走らせ、育て、十二の陣を越える</p><div class="fan a">${F.map(([e, p]) => cardEl(e, p, false)).join('')}</div></div><div class="fan b" aria-hidden="true">${F.map(([e, p]) => cardEl(e ^ 1, p, true)).join('')}</div><div class="dn">${main}${store.rec.deep > 1 && !r ? `<div class="deep"><button type="button" id="dm" aria-label="浅く">−</button><b>深さ ${deep}</b><button type="button" id="dp" aria-label="深く">＋</button></div>` : ''}<div class="links">${r || !store.tut ? `<button type="button" id="t-new">${r ? '新しい旅' : 'すぐに旅をはじめる'}</button>` : ''}${store.tut || r ? '<button type="button" id="t-tu">チュートリアル</button>' : ''}<button type="button" id="t-ru">あそびかた</button><button type="button" id="t-re">旅の記録</button><button type="button" id="t-sn">音：${store.snd ? 'あり' : 'なし'}</button></div></div>`;
    const on = (id, f) => { const b = $(id); if (b) b.onclick = () => { A.wake(); f(); }; };
    on('#t-go', resume); on('#t-tu', tutorial); on('#t-ru', () => rules(hide)); on('#t-re', records); on('#t-sn', () => { store.snd = !store.snd; A.set(store.snd); save(); home(); }); on('#dm', () => { deep--; home(); }); on('#dp', () => { deep++; home(); });
    on('#t-new', () => { if (!store.run) return begin(deep); show(`<h3>いまの旅を終えて、新しくはじめますか</h3><p>${r.S.battle + 1}戦目まで進んだ旅は消えます。</p>${store.rec.deep > 1 ? `<p>新しい旅は、深さ ${deep} です。</p>` : ''}<div class="btns"><button type="button" class="go" id="y">新しくはじめる</button><button type="button" class="sub" id="n">やめておく</button></div>`); $('#y').onclick = () => begin(deep); $('#n').onclick = hide; });
  }
  function rules(back) {
    const c = cardEl, row = (p, t, s) => `<li><span class="pic">${p}</span><span><strong>${t}</strong>${s}</span></li>`; show(`<h3>あそびかた</h3><ul class="rule">${row(c(0, 3) + c(0, 2, 1), '同じ元素は、吸って足す', '合成です。相手の力が自分以下なら吸い込めます。') + row(c(0, 5) + c(1, 3, 1), '反対の元素は、引き算', '対消滅です。火と水、風と土が反対。0 になると、その手番は散ります。') + row(c(0, 3) + c(2, 2, 1), 'それ以外は、壁になる', '先にほかの札で崩すと、奥の札が手前へ降りてきます。') + row(c(3, 4, 1) + c(1, 1, 1), '手番の終わりに、手前の列が襲う', '手前の札の力だけ、器が減ります。器が 0 になると砕けます。') + row(c(2, 3) + c(2, 7), '減った力は戻り、育った力は残る', '育ったまま戦いを終えると＋1、二倍以上なら＋2、その札がずっと強くなります。') + row(c(0, 5) + c(1, 5, 1), '札を得ると、その反対が敵に生まれる', '反対の札には「影」のしるしがつきます。手札は六枚まで。同じ元素の札に重ねて、一枚に合成もできます。') + Object.keys(SP).map(k => row(`<span class="card own ${k}">${spFace(k)}</span>`, `${SP[k][0]}：${SPT[k][0]}`, SPT[k][1] + '主を倒すと選べます。一戦に一度だけです。')).join('')}</ul><p>四戦目、八戦目、十二戦目に主がいます。一手戻すのは、ひと手番の中なら何度でもできます。道の途中で来た道を戻ると、そこまで取り消せます。</p><button type="button" class="go" id="bk">閉じる</button>`); $('#bk').onclick = back;
  }
  function records() { const R = store.rec, f = R.far; show(`<h3>旅の記録</h3><p>${R.clears.length ? `渡りきった旅 ${R.clears.length}回。` : 'まだ渡りきった旅はありません。'}${f && f.battle < 12 ? `いちばん遠くは、深さ ${f.deep} の${f.battle + 1}戦目です。` : ''}</p><div class="list">${R.clears.map(r => `<div><b>深さ ${r.deep}</b>　${r.d}<br>${r.rounds}手番・最長の道 ${r.best}枚・最大の力 ${r.max}・やり直し ${r.redo}回<div class="six">${r.hand.map(([e, p]) => cardEl(e, p, false)).join('')}</div></div>`).join('')}</div><button type="button" class="go" id="bk">閉じる</button>`); $('#bk').onclick = hide; }
  $('#menu').onclick = () => { if (busy && over.hidden && !(les && les.done)) return; const was = over.hidden; if (!was) return; path = []; paint(); show(`<h3>${mode === 'lesson' ? '練習' : `${S.battle + 1}戦目　${FORM[S.form]}`}</h3>${mode === 'play' && S.boss ? BOSS[S.boss] : ''}<button type="button" class="go" id="m1">つづける</button><div class="btns">${mode === 'play' ? '<button type="button" class="sub" id="m2">この戦いを最初から<small>やり直しに数えます</small></button>' : ''}<button type="button" class="sub" id="m3">あそびかた</button></div><div class="btns"><button type="button" class="sub" id="m4">音：${store.snd ? 'あり' : 'なし'}</button><button type="button" class="sub" id="m5">題へ戻る${mode === 'play' ? '<small>つづきから遊べます</small>' : ''}</button></div>`); const close = () => { hide(); paint(); }; $('#m1').onclick = close; if ($('#m2')) $('#m2').onclick = () => again(0); $('#m3').onclick = () => rules(close); $('#m4').onclick = () => { store.snd = !store.snd; A.set(store.snd); save(); $('#m4').textContent = `音：${store.snd ? 'あり' : 'なし'}`; }; $('#m5').onclick = home; };

  new ResizeObserver(() => { horizon(); if (!title.hidden) return; drawField(); if (!busy) paint(); }).observe(field); addEventListener('resize', horizon);
  A.set(store.snd); const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ store })); const boot = d => { if (d && d.store && !store.run && d.store.run) { store = d.store; } home(); horizon(); }; if (hot && hot.ready) hot.ready(boot); else boot();
  window.KT = { get S() { return S; }, set S(v) { S = v; }, get mode() { return mode; }, get busy() { return busy; }, get les() { return les; }, get store() { return store; }, at, geo, draw };
}
