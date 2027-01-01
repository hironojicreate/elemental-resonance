/* 律合わせ：企画の図と、律をつくってみる仕掛け */
(() => {
  const $ = s => document.querySelector(s), c = (e, n, x = '') => `<span class="card e${e} ${x}"><img alt="" src="art/e${e}${n}.jpg"><b>${n}</b><span>${EL[e]}</span></span>`, x = (t, e = 0, k = '') => `<span class="x ${k}" ${k ? '' : `style="background-image:url(art/x${e}.jpg)"`}>${t}</span>`;
  $('#f1').innerHTML = c(0, 3, 'sm') + '＋' + c(0, 2, 'sm') + '＝' + c(0, 5);
  $('#f2').innerHTML = c(0, 3, 'sm') + '×' + c(1, 4, 'sm') + '＝' + `<span class="x" style="background-image:url(art/x0.jpg)">12</span>`;
  $('#f3').innerHTML = x('12') + '−12＝' + x('0', 0, 'g');
  $('#f4').innerHTML = `<span class="x" style="background-image:url(art/x0.jpg);font-size:24px">攻め 5</span>` + '−' + c(1, 3, 'sm') + `<span class="hit">器 −2</span>`;
  const KAMI_TO = { grow: '隣の座の力が増えたとき', free: '縦か横に払ったとき', guard: '隣の座が攻めを受け止めたとき', even: '隣の座が、向かいと同じ力になったとき', tune: '混沌をぴったり0にしたとき', dawn: '手番のはじめに' };
  let u = 'grow', l = 'spark';
  $('#pu').innerHTML = Object.keys(KAMI).map(k => `<button type="button" data-u="${k}" style="font-family:'Yuji Syuku',serif">${KAMI[k].t}</button>`).join(''); $('#pl').innerHTML = Object.keys(SHIMO).map(k => `<button type="button" data-l="${k}" class="f-${k}">${SHIMO[k].t}</button>`).join('');
  const show = () => { const s = { u, l }; $('#mk').innerHTML = RITSU.ritsu(s); $('#mkd').textContent = `${KAMI_TO[u]}、${SHIMO[l].d(RT.power(s))}。`; document.querySelectorAll('.pk button').forEach(b => b.setAttribute('aria-pressed', b.dataset.u === u || b.dataset.l === l)); };
  document.querySelectorAll('.pk').forEach(p => p.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.u) u = b.dataset.u; else l = b.dataset.l; RS.wake(); RS.join(); show(); }); show();
  $('#tri').innerHTML = Object.entries(SP).map(([k, s]) => `<article><span class="card sp ${k}"><img alt="" loading="lazy" src="art/${k}.jpg"><b>${s.k}</b></span><h3>${s.n}<br>${s.t}</h3><p>${s.d}</p></article>`).join('');
  $('#lands').innerHTML = LANDS.map((d, e) => `<article><img alt="" loading="lazy" src="art/${d.k}-c.jpg"><div><h3>${d.n}<small>${d.r}・${EL[e]}の国</small></h3><dl><dt>主：${d.l}</dt><dd>${d.s}。</dd><dt>出会う人：${d.w}</dt><dd>下の句「${SHIMO[d.q].t}」をくれる。</dd></dl></div></article>`).join('');
  const last = $('#last'); new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { last.style.backgroundImage = 'url(art/utsuro-w.jpg)'; o.disconnect(); } }, { rootMargin: '600px' }).observe(last);
  // 数字は tools/ritsu/sim.js で400回ずつ回した結果
  const B = [['手番の先を読んで打つ', 78], ['先を読むが、途中で札を増やさない', 38], ['目の前の大きな一手だけを選ぶ', 26], ['先を読むが、律を置かない', 11], ['でたらめに打つ', 5]];
  $('#barn').textContent = '400回ずつの試算です。澪の海と翔ける原の主の特別なきまりは、まだ入れていません。人が遊んだときの難しさも、これから確かめるところです。';
  $('#bars').innerHTML = B.map(([t, v]) => `<div><span>${t}</span><u style="--w:${v}%"></u><b>${v}%</b></div>`).join('');
  // ほかの二案の図
  const col = ['#ff6a2b', '#3b7dff', '#c9f7ea', '#d9a860'], R = (X, Y, w, h, f, o = '') => `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="5" fill="${f}" ${o}/>`;
  const st = [[0, 0], [1, 2], [2, 1], [-1, 3], [3, 0], [-1, 2], [0, 1], [1, 0], [-1, 1]]; $('#s1').innerHTML = st.map(([e, n], i) => { const X = 78 + i % 3 * 78, Y = 4 + (i / 3 | 0) * 82; return R(X, Y, 70, 76, e < 0 ? '#1b1d24' : col[e], e < 0 ? 'stroke="#ffffff50"' : '') + Array.from({ length: n }, (_, j) => `<circle cx="${X + 18 + j * 17}" cy="${Y + 56}" r="7" fill="#07080b" stroke="#fff" stroke-width="1.5"/>`).join(''); }).join('');
  $('#s2').innerHTML = `<circle cx="190" cy="125" r="88" fill="none" stroke="#ffffff40"/>` + Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45} 190 125)">${R(172, 12, 36, 50, [col[0], col[0], col[3], col[1], col[2], '#1b1d24', col[1], col[3]][i], 'stroke="#ffffff50"')}</g>`).join('') + '<path d="M190 125 238 77" stroke="#fff" stroke-width="3"/><circle cx="190" cy="125" r="7" fill="#fff"/>';
})();
