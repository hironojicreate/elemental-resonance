// 音を描き出して、割れ（1に届く）と「プチッ」（前後と釣り合わない一瞬の段差）がないかを確かめる。
// node tools/shinri/test/sound.js
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('about:blank');await p.addScriptTag({path:path.resolve(__dirname,'../../../shinri/audio.js')});
const run=k=>p.evaluate(async k=>{
 const X={静か:[],合成:[[.25,()=>AU.put(n%4,1+n%4,n%3===0)],[.25,()=>AU.lay()]],奪う:[[.9,()=>{AU.put(n%4,2+n%2);AU.steal()}]],対消滅:[[1.1,()=>AU.ann()]],闇と無垢:[[.7,()=>n%2?AU.dark():AU.pure()]],真理:[[2.2,()=>AU.truth(n%4,n%2===0)]],決着:[[.6,()=>AU.lay()],[5,()=>AU.end(n%2===0)]],手番:[[1.4,()=>{AU.turn();AU.put(n%4,3)}]],音を切る:[[1,()=>{AU.put(n%4,4);AU.set(n%2===0)}]]};
 let n=0;const SR=44100,LEN=13,C=new OfflineAudioContext(1,SR*LEN,SR);Object.defineProperty(C,'state',{get:()=>'running'});
 AU.c=null;AU.pad=null;AU.on=true;AU.init(C);AU.start();const last=X[k].map(()=>0);
 for(let t=.25;t<LEN-.5;t+=.25)C.suspend(Math.ceil(t*SR/128)*128/SR).then(()=>{AU.tick();X[k].forEach(([iv,f],i)=>{if(t-last[i]>=iv-.01){last[i]=t;f();n++}});OfflineAudioContext.prototype.resume.call(C)});
 const d=(await C.startRendering()).getChannelData(0);let pk=0,clip=0,sq=0;for(const v of d){pk=Math.max(pk,Math.abs(v));sq+=v*v;if(Math.abs(v)>=.99)clip++}
 // 2階の差分が、まわり4msの大きさに比べて飛び抜けている所を数える
 let pops=0,lp=-1e9;const g=new Float32Array(d.length);for(let i=2;i<d.length;i++)g[i]=Math.abs(d[i]-2*d[i-1]+d[i-2]);const W=176;for(let i=W;i<d.length-W;i++){if(g[i]<.03)continue;let s=0;for(let j=-W;j<=W;j++)if(Math.abs(j)>6)s+=g[i+j]*g[i+j];if(g[i]>14*Math.sqrt(s/(2*W-12))&&i-lp>400){pops++;lp=i}}
 return{最大:+pk.toFixed(3),平均:+Math.sqrt(sq/d.length).toFixed(4),割れ:clip,プチッ:pops}},k);
const out={};for(const k of['静か','合成','奪う','対消滅','闇と無垢','真理','決着','手番','音を切る'])out[k]=await run(k);console.table(out);const bad=Object.values(out).some(o=>o.割れ||o.プチッ||!(o.平均>.001));console.log(bad?'不合格':'合格');await b.close();process.exit(bad?1:0)})();
