// チュートリアルを指の動きで最後まで通す。わざと間違えて、行き止まりの案内と一手戻すも確かめる。node tools/kagami/test/tutorial.js [ph|pc|sm] [画像の置き場所]
const { chromium } = require('playwright'), { KG: K } = require('../../../kagami/engine.js'), [, , size = 'ph', out = ''] = process.argv, VP = { ph: { width: 390, height: 844 }, pc: { width: 1280, height: 900 }, sm: { width: 360, height: 640 } }[size];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: VP, hasTouch: size !== 'pc' })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); let n = 0, bad = 0; const { press, up, line } = await require('./hand.js')(p, size !== 'pc');
  const shot = async s => { if (out) await p.screenshot({ path: `${out}/t${size}-${String(n++).padStart(2, '0')}-${s}.png` }); }, idle = () => p.waitForFunction(() => !KT.busy || KT.les && KT.les.done, null, { polling: 30 });
  const pos = q => p.evaluate(q => { const G = KT.geo(), P = KT.at(q.c, q.y, G), r = document.querySelector('#field').getBoundingClientRect(); return [r.left + P.x + G.cw / 2, r.top + P.y + G.ch / 2]; }, q), mid = async s => { const r = await p.locator(s).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const run = async (i, path) => { const pts = []; for (const q of path) pts.push(await pos(q)); await line(await mid('#h' + i), [[pts[0][0], (await p.locator('#near').boundingBox()).y + 4], ...pts]); await up(); await p.waitForTimeout(40); await idle(); };
  const clash = async t => { const o = await p.evaluate(() => { const r = document.querySelector('#say').getBoundingClientRect(); return [...document.querySelectorAll('#field .card')].some(c => { const q = c.getBoundingClientRect(); return c.style.opacity !== '0' && q.top < r.bottom && q.left < r.right && q.right > r.left; }); }); if (o) { bad++; console.log('文と札が重なる', t); } };
  await p.goto('http://localhost:8123/kagami/'); await press('#t-tu'); await p.waitForTimeout(350);
  for (let g = 0; g < 40 && await p.evaluate(() => KT.mode) === 'lesson' && !await p.locator('#st').count(); g++) {
    const h = await p.evaluate(() => { const l = KT.les; return { h: l.hint && l.hint[l.n], done: l.done, t: l.t, free: !l.hint }; }); await clash(h.t + (h.done ? '（できた）' : ''));
    if (h.done) { await shot('ok'); await press('#nx'); await p.waitForTimeout(350); continue; }
    if (h.free) { await shot('free'); const go = S => { if (K.clear(S)) return []; for (let i = 0; i < 3; i++) if (!S.hand[i].used && S.hand[i].p > 0) for (const q of K.allPaths(S, i)) { const T = K.clone(S); K.walk(T, i, q); const r = go(T); if (r) return [[i, q], ...r]; } return null; }; const S = await p.evaluate(() => JSON.parse(JSON.stringify(KT.S))); const sol = go(S); let m = 0;
      for (; m < 3; m++) { const T = await p.evaluate(() => JSON.parse(JSON.stringify(KT.S))); const i = T.hand.findIndex((a, i) => K.options(T, i).length); if (i < 0) break; await run(i, [{ c: K.options(T, i)[0], y: 0 }]); } await shot('stuck'); if (!/行き止まり/.test(await p.innerText('#say'))) { bad++; console.log('行き止まりの案内が出ない'); } if (size === 'sm') { await press('#nx'); await p.waitForTimeout(350); if (await p.evaluate(() => KT.S.hand.some(h => h.used))) { bad++; console.log('並べ直せない'); } m = 0; }
      for (; m > 0; m--) await press('#undo'); if (/行き止まり/.test(await p.innerText('#say'))) { bad++; console.log('戻しても案内が残る'); }
      for (const [i, q] of sol) await run(i, q); continue; }
    await shot('les'); if (h.h.end) { await press('#end'); await p.waitForTimeout(40); await idle(); } else await run(h.h.i, h.h.path);
  }
  await shot('end'); const ok = await p.locator('#st').count(); await press('#st'); await p.waitForTimeout(200); console.log(size, 'チュートリアル', ok ? '最後まで' : '途中', (await p.evaluate(() => KT.mode)), 'おかしな点', bad, 'エラー', errs.join(' ') || 0); await b.close(); process.exit(ok && !bad && !errs.length ? 0 : 1);
})();
