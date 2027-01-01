// 本物の指・マウスで、見本を最後まで通す：node drive.js w|p|s 始まりの段 撮る(1)
const { open } = require('./shot.js'), { think, value } = require('./bots.js');
const KIND = { w: { vp: { width: 1280, height: 800 } }, p: { vp: { width: 390, height: 844 }, touch: 1 }, s: { vp: { width: 375, height: 620 }, touch: 1 }, t: { vp: { width: 1024, height: 700 } }, n: { vp: { width: 1280, height: 720 }, nogl: 1 } };
(async () => {
  const [, , k, from = '0', shot = '0', limit = '52', calm = '0'] = process.argv, o = { ...KIND[k], calm: calm === '1' }, { pg, ctx, err, close } = await open(o), t0 = Date.now(); let n = 0, cdp = o.touch ? await ctx.newCDPSession(pg) : null;
  const snap = async s => { if (shot === '1') await pg.screenshot({ path: `${process.env.OUT || 'shots'}/d-${k}-${String(n++).padStart(2, '0')}-${s}.png` }); };
  const tch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tap = async (x, y) => { if (cdp) { await tch('touchStart', x, y); await pg.waitForTimeout(40); await tch('touchEnd'); } else await pg.mouse.click(x, y); };
  const drag = async (a, b) => { const N = 7; if (cdp) await tch('touchStart', ...a); else { await pg.mouse.move(...a); await pg.mouse.down(); } for (let i = 1; i <= N; i++) { const x = a[0] + (b[0] - a[0]) * i / N, y = a[1] + (b[1] - a[1]) * i / N; if (cdp) await tch('touchMove', x, y); else await pg.mouse.move(x, y); await pg.waitForTimeout(16); } if (cdp) await tch('touchEnd'); else await pg.mouse.up(); };
  const c = async sel => { const b = await pg.locator(sel).first().boundingBox(); if (!b) throw new Error('ない ' + sel); return [b.x + b.width / 2, b.y + b.height / 2]; }, hit = async sel => tap(...await c(sel));
  const over = async w => { const r = await pg.evaluate(() => { const de = document.documentElement, W = innerWidth, H = innerHeight, bad = []; for (const e of document.querySelectorAll('#ui button,#ui .v,#ui h2,#ui .card,#ui .corner,#ui .say')) { const b = e.getBoundingClientRect(); if (b.width && (b.left < -1 || b.right > W + 1 || (b.bottom > H + 1 && !e.closest('.sheet')))) bad.push((e.id || e.className) + ' ' + [b.left, b.top, b.right, b.bottom].map(Math.round)); } return [de.scrollWidth > W ? 'yoko' : '', ...bad.slice(0, 4)].filter(Boolean); }); if (r.length) console.log('はみ出し', w, r); };
  if (+from) { await pg.evaluate(i => { RITSU.newTrip(); const G = RITSU.G; if (i >= 5) G.ups = ['grow']; if (i >= 9) { G.ups = ['grow']; G.lows = ['spark']; G.sk = [{ u: 'grow', l: 'spark' }, null, null, null]; G.deck.push(sp(['light', 'pure', 'dark'][i % 3])); } if (i >= 12) { G.ups = ['grow', 'free']; G.lows = ['spark', 'heal']; } if (i >= 14) { G.sk[3] = { u: 'free', l: 'heal' }; G.deck.push(el(0, 3)); } RITSU.go(i); }, +from); } else { await snap('title'); await hit('#new'); }
  let step = -1, moves = 0, log = [], idle = 0;
  while (Date.now() - t0 < limit * 1e3) {
    const q = await pg.evaluate(() => ({ i: RITSU.G && RITSU.G.i, mode: RITSU.mode, busy: RITSU.busy, ovl: !!document.querySelector('.ovl'), S: RITSU.mode === 'battle' && !RITSU.busy ? JSON.stringify(RITSU.S) : null }));
    if (q.i !== step) { step = q.i; log.push(step); await pg.waitForTimeout(calm === '1' ? 80 : q.mode === 'scene' ? 2900 : 900); await over(step + q.mode); await snap(step + q.mode); continue; }
    if (q.ovl) { await pg.waitForTimeout(250); await snap('ovl'); const h = await pg.textContent('.ovl h2'); console.log(`段${step}`, h, await pg.textContent('.ovl p')); await hit('.ovl #nx'); await pg.waitForTimeout(300); continue; }
    if (q.mode === 'scene') { await hit('#nx'); await pg.waitForTimeout(200); if (await pg.evaluate(i => RITSU.G.i === i, step)) await hit('#nx'); await pg.waitForTimeout(150); continue; }
    if (q.mode === 'pick') { await hit(`.opts button:nth-child(${process.env.PICK || 1})`); await pg.waitForTimeout(700); continue; }
    if (q.mode === 'join') { const a = await c('.shimoh'); await drag(a, [a[0] + 60, a[1]]); await pg.waitForTimeout(700); await snap('join'); await pg.waitForTimeout(calm === '1' ? 200 : 1700); await snap('place'); await hit('.weave .corner[data-c="0"]'); await pg.waitForTimeout(200); await snap('placed'); await hit('#ok'); continue; }
    if (q.mode === 'weave') { await hit('#swap'); await pg.waitForTimeout(120); await hit('.weave .corner.has'); await pg.waitForTimeout(150); await over('weave'); await snap('weave'); await hit('#ok'); continue; }
    if (q.mode === 'map') { await snap('map'); console.log('最後まで', ((Date.now() - t0) / 1e3).toFixed(0) + '秒'); break; }
    if (q.mode === 'battle') {
      if (q.busy || !q.S) { await pg.waitForTimeout(60); if (++idle > 400) { console.log('動かない'); break; } continue; } idle = 0;
      const S = JSON.parse(q.S), tut = step === 5 && await pg.evaluate(() => RITSU.G.st.calm === 0 && RITSU.S.turn === 1 && RITSU.S.tune === 0); if (S.over) { await pg.waitForTimeout(100); continue; }
      let m; if (tut) { const e = S.p[0] ? 1 : 0; m = S.p[0] && S.p[1] ? ['f', 0] : ['p', S.hand.find(c => c.e === e && c.n === 2).id, 0]; } else m = think(S, value)[0];
      if (moves % 6 === 2) { await over(step + '戦い'); await snap('fight'); }
      moves++; const before = q.S;
      if (!m) await hit('#end');
      else if (m[0] === 'f') { if (moves % 3) { const a = await c(m[1] ? '.s2' : '.s0'), b = await c(m[1] ? '.s3' : '.s1'); if (moves % 2) await drag(a, b); else { const x = await c('.foe'); await drag(x, m[1] ? [x[0] + 90, x[1]] : [x[0], x[1] + 100]); } } else await hit(`.sweep [data-a="${m[1]}"]`); }
      else { const sel = `.hand .card[data-id="${m[1]}"]`, cd = S.hand.find(c => c.id === m[1]), t = cd.k === 'el' ? cd.e : cd.k === 'dark' ? 'x' : m[2], dst = t === 'x' ? '.foe' : `.s${t}`; if (moves % 2) await drag(await c(sel), await c(dst)); else { await hit(sel); if (cd.k === 'light' || cd.k === 'pure') { await pg.waitForTimeout(60); await hit(dst); } } }
      await pg.waitForTimeout(90); const a = await pg.evaluate(() => [RITSU.busy, JSON.stringify(RITSU.S)]); if (!a[0] && a[1] === before) { console.log('効かない手', step, m, await pg.textContent('.say')); await snap('stuck'); if (++idle > 3) break; }
      if (shot === '1' && m && m[0] === 'f') { await pg.waitForTimeout(260); await snap('clash'); }
    }
  }
  console.log(k, '段', log.join(' '), '手', moves, err); await close();
})().catch(e => { console.error(e); process.exit(1); });
