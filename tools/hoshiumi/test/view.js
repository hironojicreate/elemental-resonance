// 星の見せ方：題字の星と星図で拡大した星が、脈打たずに回ること。ドラッグで変わるのは見る方向だけで、自転は止まらないこと。割合が正しいこと。
// node tools/hoshiumi/test/view.js
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const err=[],bad=[],ok=(n,v)=>{if(!v)bad.push(n)};const file='file://'+path.join(__dirname,'../../../hoshiumi.html');
const seed=()=>{const S=HOSHI.store;S.tut=1;const mk=(pow,seed,o)=>({mag:2,pow,seed,song:1,at:1,n:2,best:31,...o});Object.assign(S.stars,{fire:mk([121,39,21,20],7),life:mk([50,60,46,44],3),truth:mk([52,50,48,50],21,{tr:1,at:2})});HOSHI.title()};
// 1. 絵を比べる（時間を手で進める）
const still=async()=>{const p=await b.newPage({viewport:{width:390,height:760}});p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{window.__hold=true});await p.goto(file);await p.waitForTimeout(300);await p.evaluate(seed);
 const r=await p.evaluate(()=>{const pic=()=>{HOSHI.drawGL();return document.querySelector('#gl').toDataURL()},run=n=>{for(let i=0;i<n;i++)HOSHI.update(1/30)},pulse=()=>{const c=MU.c;MU.c={currentTime:9};MU.run=true;MU.beatAt=1;HOSHI.update(0);MU.c=c},E=HOSHI.eye;
  const test=()=>{const o={};run(200);const a=pic();o.くり返しても同じ=pic()===a;pulse();o.脈打たない=pic()===a;run(30);o.回る=pic()!==a;const c=pic();E.a=.8;E.b=-.5;o.見る方向で変わる=pic()!==c;E.a=E.b=0;o.戻せば元の絵=pic()===c;const s0=HOSHI.spin;run(30);const s1=HOSHI.spin;E.drag={id:9};E.a=.4;run(30);const s2=HOSHI.spin;E.drag=null;E.a=0;o.掴んでも自転は同じ速さ=Math.abs((s2-s1)-(s1-s0))<1e-9;return o};
  const o={題字:test()};HOSHI.chart('title');HOSHI.view('life');o.星図の星=test();o.輪のある星=(HOSHI.unview(),HOSHI.view('truth'),test());return o});
 for(const k in r)for(const j in r[k])ok(k+' '+j,r[k][j]);await p.close()};
// 2. 本物の指とマウスで
const hand=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>err.push(e.message));await p.goto(file);await p.waitForTimeout(300);await p.evaluate(seed);await p.waitForTimeout(900);
 const n=w+' ',eye=()=>p.evaluate(()=>[HOSHI.eye.a,HOSHI.eye.b]),mid=q=>p.evaluate(q=>{const r=document.querySelector(q+' .orbit').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width/2]},q);
 const drag=async(q,dx,dy)=>{const[x,y]=await mid(q);await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=5;i++)await p.mouse.move(x+dx*i/5,y+dy*i/5);await p.waitForTimeout(130);await p.mouse.up()};
 await drag('#title',-60,30);let e=await eye();ok(n+'題字のドラッグ',e[0]>.15&&e[1]<-.05);
 await p.click('#bChart');await p.click('[data-s=water]');ok(n+'未発見は拡大しない',await p.evaluate(()=>!HOSHI.viewing&&/創り方/.test(document.querySelector('#info').textContent)));
 await p.click('[data-s=fire]');await p.waitForTimeout(900);ok(n+'拡大した',await p.evaluate(()=>!!HOSHI.viewing&&!document.querySelector('#view').hidden&&document.querySelector('#chart').hidden&&document.querySelector('#vName').textContent==='灼熱の星'));e=await eye();ok(n+'向きは正面から',e[0]===0&&e[1]===0);
 await p.waitForFunction(()=>Math.abs(HOSHI.cam.x-innerWidth/2)<1.5&&Math.abs(HOSHI.cam.y-innerHeight/2)<1.5,null,{timeout:15000}).catch(()=>bad.push(n+'中央へ来ない'));const c=await mid('#view');ok(n+'大きく見える '+c.map(Math.round),c[2]>Math.min(w,h)*.3);
 ok(n+'割合',await p.evaluate(()=>[...document.querySelectorAll('#vMix .num span')].map(x=>x.textContent).join()==='火 60%,水 19%,風 11%,土 10%'));
 await drag('#view',70,-40);e=await eye();ok(n+'拡大した星のドラッグ',e[0]<-.15&&e[1]>.05);ok(n+'説明は一度だけ',await p.evaluate(()=>document.querySelector('#vHint').hidden&&HOSHI.store.turned===1));
 await p.click('#bView');ok(n+'星図へ戻る',await p.evaluate(()=>!HOSHI.viewing&&!document.querySelector('#chart').hidden));await p.click('[data-s=truth]');await p.keyboard.press('Escape');ok(n+'Escで戻る',await p.evaluate(()=>!HOSHI.viewing&&!document.querySelector('#chart').hidden));
 await p.click('#bBack');ok(n+'タイトルへ',await p.evaluate(()=>HOSHI.scene==='title'&&!document.querySelector('#title').hidden));await p.click('#bPlay');ok(n+'遊びは正面から',await p.evaluate(()=>HOSHI.scene==='play'&&HOSHI.eye.a===0));await p.close()};
// 3. 割合は足して必ず100
const sums=async()=>{const p=await b.newPage();await p.goto(file);await p.waitForTimeout(200);ok('割合の和',await p.evaluate(()=>{for(let i=0;i<4000;i++){const v=[0,1,2,3].map(()=>Math.floor(Math.random()*90));v[0]++;const c=HOSHI.pct(v);if(c.reduce((a,b)=>a+b)!==100||c.some((x,j)=>Math.abs(x-v[j]/v.reduce((a,b)=>a+b)*100)>=1))return false}return true}));await p.close()};
await Promise.all([still(),hand(1280,760),hand(390,760),sums()]);console.log(bad.length?'NG '+bad.join('・'):'ok',err.length?err:'no errors');await b.close();process.exit(bad.length||err.length?1:0)})()
