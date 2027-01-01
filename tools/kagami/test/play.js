// 指の動きで十二戦を通す試験。画面の札・数・器が、きまり（engine.js）の計算と一手ごとに合うかを見る。
// node tools/kagami/test/play.js [ph|pc|sm] [しのぎ方 fill|stack|rest] [深さ] [画像の置き場所]　先に python3 -m http.server 8123 をリポジトリの根で
// CALM=1 動きを減らす設定で手早く通す。FROM=4 TO=7 で、途中の戦い（0から）だけを、本来の動きで試す
const { chromium } = require('playwright'), { KG: K } = require('../../../kagami/engine.js');
const [, , size = 'ph', style = 'fill', deep = '1', out = ''] = process.argv, VP = { ph: { width: 390, height: 844 }, pc: { width: 1280, height: 900 }, sm: { width: 360, height: 640 } }[size];
const FROM = +(process.env.FROM || 0), TO = +(process.env.TO || 11);
// 途中の戦いの始まりを、自動の打ち手で作る
function ahead(to) { for (let seed = 1; ; seed++) { const S = K.fresh(seed, +deep); let ok = true; while (ok && S.battle < to) { K.deal(S); while (!K.clear(S) && S.hp > 0) { for (const m of K.plan(K.clone(S))) { if (m.k) K.place(S, m.k, m.c, m.y); else K.walk(S, m.i, m.path); if (K.clear(S)) break; } if (!K.clear(S)) K.endRound(S); } if (S.hp <= 0) { ok = false; break; } K.grow(S); const o = K.offers(S)[1], j = S.hand.findIndex(a => a.e === o.e); K.take(S, o, S.hand.length < K.MAX ? -1 : j); if (S.battle === 3) S.own.push('hikari'); if (S.battle === 7) S.own.push('yami'); S.battle++; } if (ok) { K.deal(S); return S; } } }
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await (await b.newContext({ viewport: VP, hasTouch: size !== 'pc', reducedMotion: process.env.CALM ? 'reduce' : 'no-preference' })).newPage(), errs = []; let moves = 0, puts = 0, undo = 0, loses = 0, shots = 0, bad = 0;
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text()));
  const shot = async n => { if (out) await p.screenshot({ path: `${out}/${size}-${String(shots++).padStart(2, '0')}-${n}.png` }); };
  const state = () => p.evaluate(() => ({ S: JSON.parse(JSON.stringify(KT.S)), mode: KT.mode, busy: KT.busy, over: !document.querySelector('#over').hidden, run: !!KT.store.run, phase: KT.store.run && KT.store.run.phase }));
  const idle = (t = 15000) => p.waitForFunction(() => !KT.busy || !document.querySelector('#over').hidden || (KT.les && KT.les.done), null, { timeout: t, polling: 30 });
  const pos = q => p.evaluate(q => { const G = KT.geo(), P = KT.at(q.c, q.y, G), r = document.querySelector('#field').getBoundingClientRect(); return [r.left + P.x + G.cw / 2, r.top + P.y + G.ch / 2]; }, q);
  const mid = async s => { const r = await p.locator(s).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const line = async (a, pts) => { await p.mouse.move(...a); await p.mouse.down(); for (const q of pts) await p.mouse.move(q[0], q[1], { steps: 3 }); };
  const check = async (T, what) => { const { S } = await state(), v = s => JSON.stringify([s.cols.map(c => c.map(x => [x.e, x.q, x.mk, x.pure])), s.hand.map(h => [h.e, h.p, h.used]), s.hp, s.sp, s.round]); if (v(S) !== v(T)) { bad++; console.log('ずれ', what, v(S), v(T)); } const dom = await p.evaluate(() => [...document.querySelectorAll('#field .card:not(.ghost)')].filter(d => d.style.opacity !== '0').map(d => [d.dataset.c, d.dataset.y, d.querySelector('b').textContent].join()).sort().join(' ')), want = T.cols.flatMap((c, i) => c.slice(0, K.VIS).map((x, y) => [i, y, x.q].join())).sort().join(' '); if (dom !== want) { bad++; console.log('画面のずれ', what, '\n', dom, '\n', want); } };
  await p.goto('http://localhost:8123/kagami/'); await p.evaluate(d => { const s = KT.store; s.tut = true; s.rec.deep = d.deep; if (d.S) s.run = { S: d.S, ck: d.S, phase: 'battle', g: null }; localStorage.setItem('kagami.v1', JSON.stringify(s)); }, { deep: +deep, S: FROM ? ahead(FROM) : null }); await p.reload(); await p.waitForSelector('#t-new'); await shot('title'); const t0 = Date.now(); await p.click(FROM ? '#t-go' : '#t-new');
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) { bad++; console.log('横にはみ出す', over); }
  let done = false, reload = 0, seen = new Set();
  while (!done) {
    await idle(); const st = await state(), T = st.S; if (T.battle > TO && st.mode === 'play') break;
    if (st.mode === 'lesson') { await practice(); continue; }
    if (st.over) {
      const has = async s => await p.locator(s).count() > 0;
      if (await has('#of0')) {
        const tag = 'reward' + T.battle; if (!seen.has(tag)) { seen.add(tag); if (T.battle < 2 || T.battle === 9) await shot(tag); if (T.battle === 1 || T.battle === 6) { await p.reload(); await p.click('#t-go'); reload++; await p.waitForSelector('#of0'); const B = (await state()).S; if (JSON.stringify(B) !== JSON.stringify(T)) { bad++; console.log('続きからの再開で札選びがずれた'); } } }
        if (style === 'rest' && T.battle % 3 === 2) { await p.click('#rest'); continue; }
        const o = K.offers(T), i = style === 'stack' ? 2 : 1; await p.click('#of' + i); await p.waitForTimeout(30);
        if (await p.locator('#back').count()) { if (!seen.has('dest')) { seen.add('dest'); await shot('dest'); } const same = T.hand.map((a, j) => [a, j]).filter(([a]) => a.e === o[i].e).sort((a, b) => a[0].b - b[0].b); await p.click(await p.locator('#d-1').count() && style !== 'stack' ? '#d-1' : '#d' + same[0][1]); }
      } else if (await has('[id^=p-]')) { await shot('power' + T.battle); await p.click(T.battle === 3 ? '#p-hikari' : style === 'stack' ? '#p-muku' : '#p-yami'); }
      else if (await has('#ok')) { await p.waitForTimeout(150); await shot('boss' + T.battle); await p.click('#ok'); }
      else if (await has('#re')) { loses++; if (loses === 1) await shot('lost'); if (loses > 12) { console.log('越えられない戦い', T.battle + 1); break; } await p.click(loses % 2 ? '#re' : '#re2'); }
      else if (await has('#ti')) { await shot('ending'); done = true; } else throw Error('知らない画面 ' + await p.locator('#over').innerText());
      continue;
    }
    if (T.round === 1 && !T.hand.some(h => h.used) && !seen.has('b' + T.battle)) { seen.add('b' + T.battle); if (T.battle % 4 === 3 || T.battle === 0 || T.battle === 5) { await p.waitForTimeout(1600); await shot('battle' + (T.battle + 1)); } }
    if (T.battle === 4 && !reload) { await p.reload(); await p.click('#t-go'); reload++; await check(T, '再開'); }
    const R = K.clone(T), plan = K.plan(K.clone(T));
    for (const m of plan) {
      if (m.k) { const s = await mid('#sp-' + m.k), q = await pos(m); puts++; if (puts % 2) { await line(s, [[q[0], q[1] + 20]]); await p.mouse.up(); } else { await p.mouse.click(...s); await p.mouse.click(...q); } K.place(R, m.k, m.c, m.y); await p.waitForTimeout(20); if (puts < 3) await shot('put-' + m.k); await check(R, '重ねる'); continue; }
      const h = await mid('#h' + m.i), pts = []; for (const q of m.path) pts.push(await pos(q)); const before = K.clone(R), entry = [pts[0][0], (await p.locator('#near').boundingBox()).y + 4];
      await line(h, [entry, ...pts]); if (moves === 2) await shot('drag'); await p.mouse.up(); K.walk(R, m.i, m.path); moves++; await p.waitForTimeout(30); await idle();
      const clear = K.clear(R); if (clear) { break; } await check(R, '渡る');
      if (moves % 9 === 4) { await p.click('#undo'); undo++; await check(before, '一手戻す'); await line(h, [entry, ...pts]); await p.mouse.up(); await p.waitForTimeout(30); await idle(); await check(R, 'もう一度渡る'); }
    }
    if (!K.clear(R)) { const s = (await state()); if (!s.over) { await p.click('#end'); if (K.bite(R) >= R.hp && !K.stuck(R)) await p.click('#end'); await p.waitForTimeout(30); await idle(); K.endRound(R); if (R.hp > 0) await check(R, '手番を終える'); } }
  }
  async function practice() { while ((await state()).mode === 'lesson') { const h = await p.evaluate(() => { const l = KT.les; return { h: l.hint[l.n], done: l.done, t: l.t }; }); if (h.done) { await p.click('#nx'); await p.waitForTimeout(60); continue; } const k = h.h; if (!seen.has('les' + h.t)) { seen.add('les' + h.t); await shot('practice'); } if (k.k) { const q = await pos(k); await line(await mid('#sp-' + k.k), [[q[0], q[1] + 20]]); await p.mouse.up(); } else { const pts = []; for (const q of k.path) pts.push(await pos(q)); await line(await mid('#h' + k.i), [[pts[0][0], (await p.locator('#near').boundingBox()).y + 4], ...pts]); await p.mouse.up(); } await p.waitForTimeout(40); await idle(); } }
  const rec = await p.evaluate(() => KT.store.rec); if (done) { await p.click('#ti'); await p.waitForTimeout(200); await shot('title2'); await p.click('#t-re'); await shot('records'); }
  console.log(`${size} ${style} 深さ${deep}：${done ? '十二戦を越えた' : `${FROM + 1}〜${TO + 1}戦目`}　${moves}手・重ね${puts}・戻し${undo}・負け${loses}・再開${reload}　ずれ${bad}　エラー${errs.length}　${((Date.now() - t0) / 1000).toFixed(0)}秒　記録`, JSON.stringify(rec.clears[0] || null)); if (errs.length) console.log([...new Set(errs)].join('\n'));
  await b.close(); process.exit((done || TO < 11) && !bad && !errs.length ? 0 : 1);
})();
