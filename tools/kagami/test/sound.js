// 音の割れと「プチッ」を測る。時計を差し替えて、実際の KS の関数を一手番ぶん鳴らし、書き出して見る。node tools/kagami/test/sound.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:8123/kagami/'); let ng = 0;
  const CASE = { '長い道(a)': ['a', 't=>{KS.run();for(let k=0;k<14;k++)at(k*.11,()=>KS.step(k%4,k,k%3==2?"anni":"merge"))}'], '長い道(d)': ['d', 't=>{KS.run();for(let k=0;k<14;k++)at(k*.1,()=>KS.step(k%4,k,k%3==2?"anni":"merge"))}'], '光と闇': ['b', 't=>{KS.run();at(.1,()=>KS.light());at(.2,()=>KS.step(0,1,"merge"));at(.4,()=>KS.dark());at(.5,()=>KS.step(1,2,"merge"));at(.7,()=>KS.pure());at(.9,()=>KS.put())}'], '手番の終わり': ['b', 't=>{KS.bite();at(.4,()=>KS.flip())}'], '主と勝ち': ['c', 't=>{KS.gong();at(1.5,()=>KS.shatter());at(2,()=>KS.win());at(2.9,()=>KS.win())}'], '連打': ['c', 't=>{for(let i=0;i<8;i++)at(i*.25,()=>{KS.run();KS.step(i%4,i,"anni");KS.touch(i%4,i)})}'], '負け': ['b', 't=>{KS.bite();at(.4,()=>KS.lose());at(1.4,()=>KS.pick(2))}'] };
  for (const [name, [song, f]] of Object.entries(CASE)) {
    await p.reload(); const r = await p.evaluate(async ([song, f]) => {
      let T = 0, ctx; const sr = 44100; window.AudioContext = function () { class F extends OfflineAudioContext { get currentTime() { return T; } resume() { return Promise.resolve(); } } return ctx = new F(2, sr * 7, sr); };
      window.at = (t, g) => { const o = T; T = .3 + t; g(); T = o; }; KS.wake(); KS.song(song); T = .3; (0, eval)('(' + f + ')')(); const d = (await ctx.startRendering()).getChannelData(0); let pk = 0, j = 0, s = 0; for (let i = 1; i < d.length; i++) { pk = Math.max(pk, Math.abs(d[i])); j = Math.max(j, Math.abs(d[i] - d[i - 1])); } for (let i = 0; i < sr * 2; i++) s += d[i] * d[i]; return [pk, j, Math.sqrt(s / sr / 2)];
    }, [song, f]); const ok = r[0] < .98 && r[1] < .25 && r[2] > .005; if (!ok) ng++; console.log(ok ? '○' : '×', name, '最大', r[0].toFixed(3), '隣どうしの差', r[1].toFixed(3), '大きさ', r[2].toFixed(3));
  }
  await b.close(); process.exit(ng ? 1 : 0);
})();
