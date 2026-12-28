// 誕生まで通しで遊ぶ（時計を早送り）。授かりもの・大蝕・誕生・星図・つづきから・砕けてやり直すまで。node tools/hoshiumi/test/full-run.js [画面を残すフォルダ]
const {chromium}=require('playwright'),path=require('path');const out=process.argv[2];
const BOT=`window.bot=(sec,until)=>{let w=0,tg=null;for(let i=0;i<sec*30;i++){const g=HOSHI.G;HOSHI.update(1/30);if(until&&until(g))return 1;if(!g||g.mode!=='play'||HOSHI.scene!=='play')continue;const h=g.held.get(1);if(h&&!tg){g.release(1);continue}
 if(h){const t=tg==='star'?{x:g.cx,y:g.cy}:tg;if(tg!=='star'&&(!g.react(h.s,tg)||!(g.stones.includes(tg)||g.foes.includes(tg)))){g.release(1);w=.5;continue}const dx=t.x-h.x,dy=t.y-h.y,d=Math.hypot(dx,dy)||1,m=Math.min(d,18);g.move(1,h.x+dx/d*m,h.y+dy/d*m);if(tg==='star'&&Math.hypot(h.s.x-g.cx,h.s.y-g.cy)<g.gr*.6){g.release(1);w=.5}continue}
 if((w-=1/30)>0)continue;let a=null;for(const f of g.foes){a=g.stones.find(s=>{const r=g.react(s,f);return r&&!(f.boss&&r===1)});if(a){tg=f;break}}
 if(!a){const nd=g.boss?[1,0,3,2][g.boss.e]:-1;a=g.stones.find(s=>s.t>=3&&s.e!==nd);if(a&&!g.boss)tg='star';else{a=null;for(const s of g.stones)for(const o of g.stones)if(!a&&g.react(s,o)===1&&(nd<0||s.e===nd)){a=s;tg=o}if(!a)for(const s of g.stones)for(const o of g.stones)if(!a&&g.react(s,o)&&s.e!==nd&&o.e!==nd){a=s;tg=o}}}
 if(a){g.held.set(1,{s:a,x:a.x,y:a.y});w=.3}else w=.2}return 0}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{window.__hold=true});await p.goto('file://'+path.join(__dirname,'../../../hoshiumi.html'));await p.waitForTimeout(400);
const shot=async n=>{if(!out)return;await p.evaluate(()=>{HOSHI.drawGL();HOSHI.drawFX()});await p.screenshot({path:out+'/'+n+'.jpg',type:'jpeg'})};
await p.addScriptTag({content:BOT});await p.evaluate(()=>{HOSHI.store.tut=1});
await p.click('#bPlay');await p.evaluate(()=>bot(14));await shot('r1');let gifts=0;
for(let i=0;i<3;i++){const g=await p.evaluate(()=>bot(200,g=>g.mode==='gift'));if(!g)break;await p.waitForTimeout(1700);await p.evaluate(()=>bot(1));if(i===0)await shot('r2');
 if(i===1){await p.reload();await p.waitForTimeout(400);console.log('つづきから:',await p.textContent('#bCont'));await p.addScriptTag({content:BOT});await p.click('#bCont')}
 gifts++;await p.click('.boon')}
const ec=await p.evaluate(()=>bot(200,g=>!!g.boss));await p.evaluate(()=>bot(3));await shot('r3');
// 一度わざと砕けて、大蝕からやり直す
await p.evaluate(()=>{const g=HOSHI.G;g.fall('試し');bot(1)});await p.waitForTimeout(1700);const lost=await p.isVisible('#lost');await shot('r4');await p.click('#bRetry');
const re=await p.evaluate(()=>!!HOSHI.G.boss);const won=await p.evaluate(()=>bot(200,g=>g.mode==='won'));await p.evaluate(()=>bot(.4));await shot('r5');await p.waitForTimeout(800);await p.evaluate(()=>bot(4));await p.waitForTimeout(3200);await p.evaluate(()=>bot(2));await shot('r6');
const name=await p.textContent('#eName');await p.click('#bChart2');const n=await p.$$eval('#grid [data-s] canvas',a=>a.length);await p.click('#grid [data-s] canvas');await shot('r7');
console.log({gifts,ec,lost,re,won,name,n},err.length?err:'no errors');await b.close();process.exit(won&&n===1&&!err.length?0:1)})()
