// 練習を、本物の指の操作（ポインタ）で最後まで通す。node tools/hoshiumi/test/tutorial.js [画面を残すフォルダ]
const {chromium}=require('playwright'),path=require('path');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:760}});const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('file://'+path.join(__dirname,'../../../hoshiumi.html'));await p.waitForTimeout(500);await p.click('#bPlay');
const drag=async(a,z)=>{const q=await p.evaluate(({a,z})=>{const g=HOSHI.G,f=new Function('g','return '+a)(g),t=new Function('g','return '+z)(g);return f&&t?[f.x,f.y,t.x,t.y]:null},{a,z});if(!q)return;await p.mouse.move(q[0],q[1]);await p.mouse.down();for(let i=1;i<=6;i++){const t=await p.evaluate(z=>{const o=new Function('g','return '+z)(HOSHI.G);return o&&[o.x,o.y]},z)||[q[2],q[3]];await p.mouse.move(q[0]+(t[0]-q[0])*i/6,q[1]+(t[1]-q[1])*i/6);await p.waitForTimeout(60)}await p.waitForTimeout(350);await p.mouse.up()};
const steps=[['g.stones[0]','g.stones[1]'],['g.stones[0]','({x:g.cx,y:g.cy})'],['g.stones.find(s=>s.e===0)','g.stones.find(s=>s.e===1)'],['g.stones[0]','g.foes[0]']];
const say=()=>p.textContent('#say');let ok=0;
for(let i=0;i<4;i++){const before=await say();if(out)await p.screenshot({path:out+'/tut'+i+'.jpg',type:'jpeg'});for(let k=0;k<6;k++){await drag(...steps[i]);await p.waitForTimeout(250);if(await say()!==before){ok++;break}}const mid=await say();for(let k=0;k<60&&await say()===mid;k++)await p.waitForTimeout(200)}
await p.waitForTimeout(600);const st=await p.evaluate(()=>({tut:HOSHI.G.tut,age:HOSHI.G.age,saved:HOSHI.store.tut}));
// 一時停止と再開
await p.click('#bPause');const pz=await p.isVisible('#pause');await p.click('#bResume');
console.log('段',ok+'/4',st,'一時停止',pz,err.length?err:'no errors');await b.close();process.exit(ok===4&&!st.tut&&!err.length?0:1)})()
