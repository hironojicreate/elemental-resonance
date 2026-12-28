// 音を描き出して、割れ（1を超える）と「プチッ」（前後と釣り合わない一瞬の段差）がないかを確かめる。画面がつかえた場合も混ぜる。
// node tools/hoshiumi/test/sound.js [ほかの版の html]
const {chromium}=require('playwright'),path=require('path');const file=path.resolve(process.argv[2]||path.join(__dirname,'../../../hoshiumi.html'));
(async()=>{const b=await chromium.launch();const run=async k=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>{window.__hold=true});await p.goto('file://'+file);
const r=await p.evaluate(async k=>{const cases={静か:[[0,0,0,0],0,'play'],灼熱:[[1,.2,.2,.3],2,'play'],四元:[[1,1,1,1],3,'play'],大蝕:[[1,1,1,1],3,'dark',1],誕生:[[1,1,1,1],3,'sabi'],連鎖:[[1,1,1,1],3,'play',1],重なり:[[1,1,1,1],3,'play',2],光と闇:[[1,1,1,1],2,'play',3]};
 const[l,a,m,ch]=cases[k],SR=44100,LEN=20,C=new OfflineAudioContext(1,SR*LEN,SR);MU.c=null;MU.off=1;MU.on=true;MU.init(C);MU.want=l;MU.lv=l.slice();MU.lastT=0;MU.start(0,a,m);let sd=9;const rnd=()=>((sd=Math.imul(sd,1664525)+1013904223|0)>>>0)/4294967296;let t=0,n=0;
 while(t<LEN-.6){C.suspend(Math.ceil(t*SR/128)*128/SR+.0001).then(()=>{MU.tick();if(ch&&++n%(ch===2?3:7)===0){const x=n%4,h=n/3|0;h%2?MU.merge(x,1+h%4,h):MU.burst(x,[1,0,3,2][x],1+h%4,h);if(ch===2&&h%5===0)MU.give(x,4);if(ch===2&&h%23===0)MU.hit();if(ch===3&&MU.use){if(h%4===0)MU.orb(h>>2&1);if(h%6===0)MU.use(h/6&1)}}C.resume()});t+=rnd()<.05?.15+rnd()*.15:.0167}
 const d=(await C.startRendering()).getChannelData(0);let pk=0,clip=0,sq=0;for(const v of d){pk=Math.max(pk,Math.abs(v));sq+=v*v;if(Math.abs(v)>=.999)clip++}
 // 段差：2階の差分が、まわり4ms（その前後）の大きさに比べて飛び抜けている所を数える
 let pops=0,last=-1e9;const g=new Float32Array(d.length);for(let i=2;i<d.length;i++)g[i]=Math.abs(d[i]-2*d[i-1]+d[i-2]);const W=176;for(let i=W;i<d.length-W;i++){if(g[i]<.03)continue;let s=0;for(let j=-W;j<=W;j++)if(Math.abs(j)>6)s+=g[i+j]*g[i+j];if(g[i]>14*Math.sqrt(s/(2*W-12))&&i-last>400){pops++;last=i}}
 return{最大:+pk.toFixed(3),平均:+Math.sqrt(sq/d.length).toFixed(4),割れ:clip,プチッ:pops}},k);await p.close();return[k,r]};
const out=Object.fromEntries(await Promise.all(['静か','灼熱','四元','大蝕','誕生','連鎖','重なり','光と闇'].map(run)));console.table(out);const bad=Object.values(out).some(o=>o.割れ||o.プチッ);console.log(bad?'NG':'ok');await b.close();process.exit(bad?1:0)})()
