// 第二章〈光と闇〉：開く条件・練習（本物の指の操作）・きまり・保存。node tools/hoshiumi/test/chapter2.js [画面を残すフォルダ]
const {chromium}=require('playwright'),path=require('path');const out=process.argv[2];
(async()=>{const b=await chromium.launch();const err=[],bad=[];const ok=(n,v)=>{if(!v)bad.push(n)};
const open=async()=>{const p=await b.newPage({viewport:{width:390,height:760}});p.on('pageerror',e=>err.push(e.message));await p.goto('file://'+path.join(__dirname,'../../../hoshiumi.html'));await p.waitForTimeout(300);return p};
const p=await open();
// 星3つでは開かない。先に試すボタンはある
const lock=await p.evaluate(()=>{HOSHI.store.tut=1;for(const k of['fire','water','wind'])HOSHI.store.stars[k]={mag:1,pow:[50,60,50,50],seed:3,song:0,at:1,n:1,best:9};HOSHI.title();const a=document.querySelector('#found').textContent;HOSHI.help();const r=[!document.querySelector('#ldYet').hidden,document.querySelector('[data-ld]').hidden,document.querySelector('#bTut2').textContent];HOSHI.newGame();return{a,r,ld:HOSHI.G.ld}});
ok('3つでは閉じている',!lock.ld&&lock.r[0]&&lock.r[1]&&/先に/.test(lock.r[2]));ok('あと1つ',/あと1つ/.test(lock.a));
// きまり
const rule=await p.evaluate(()=>{const Gm=HOSHI.G.constructor,g=new Gm(390,844,74,62,Math.random,4,true),o={};const at=(s,x,y)=>{s.x=x;s.y=y;return s};const drop=(k,x,y)=>{const a=at(g.addOrb(k),x,y);g.held.set(1,{s:a,x,y});g.release(1)};
 g.stones=[];g.calm=99;at(g.add(0,3),100,200);drop(0,104,206);o.光で一段=g.stones.length===1&&g.stones[0].t===4;
 drop(0,104,206);o.真理には効かない=g.stones.length===2;g.stones=g.stones.filter(s=>!(s.orb>=0));drop(1,104,206);o.闇で反対=g.stones.length===1&&g.stones[0].e===1&&g.stones[0].t===4;
 g.stones=[];let f=at(g.addFoe(2,2),200,200);drop(0,204,204);o.混沌を自分に=!g.foes.length&&g.stones.length===1&&g.stones[0].e===2&&g.stones[0].t===2;
 g.stones=[];f=at(g.addFoe(2,2),200,200);drop(1,204,204);o.混沌を反対に=g.foes.length===1&&f.e===3;g.foes=[];
 g.eclipse();at(g.boss,200,200);const e0=g.boss.e;drop(1,204,204);o.大蝕には効かない=g.boss.e===e0&&g.stones.length===1;
 const h=new Gm(390,844,74,62,Math.random,4,true);h.stones=[];h.calm=99;const mk=(a,c)=>{h.stones=[];const x=at(h.add(a,3),150,250),y=at(h.add(c,3),152,250);h.burst(x,y);return h.stones.map(s=>s.orb).join()};o.火水は光=mk(0,1)==='0';o.風土は闇=mk(2,3)==='1';
 h.stones=[];h.addOrb(0);h.addOrb(1);const sv=h.pack();const q=new Gm(390,844,74,62,Math.random,4,true);q.load(sv);o.保存で残る=q.stones.map(s=>s.orb).join()==='0,1';const old=h.pack();for(const k of['ld','used','due','nk','orbs'])delete old[k];const w=new Gm(390,844,74,62,Math.random,4,true);w.load(old);for(let i=0;i<300;i++)w.step(1/60);o.前の版の続きは第一章のまま=!w.ld&&!w.stones.some(s=>s.orb>=0);
 const n=new Gm(390,844,74,62,Math.random,0,false);n.stones=[];const x=at(n.add(0,3),150,250),y=at(n.add(1,3),152,250);n.burst(x,y);o.第一章では生まれない=n.stones.length===0;
 const u=new Gm(390,844,74,62,Math.random,4,true);for(let i=0;i<300;i++)u.step(1/60);o.始めに一つ流れてくる=u.stones.filter(s=>s.orb>=0).length===1;return o});
for(const k in rule)ok(k,rule[k]);
// 4つ目で開き、次の星づくりの前に練習が入る
await p.evaluate(()=>{HOSHI.store.stars.earth={...HOSHI.store.stars.fire};HOSHI.title();document.querySelector('#bPlay').click()});
const st=()=>p.evaluate(()=>HOSHI.T&&{i:HOSHI.T.i,w:HOSHI.T.wait>0,id:HOSHI.T.id});ok('練習が始まる',(await st())?.id==='ld');
const xy=z=>p.evaluate(z=>{const o=new Function('g','return '+z)(HOSHI.G);return o&&[o.x,o.y]},z);
const S=[['g.stones[0]','g.stones[1]'],['g.stones.find(s=>s.orb===0)','g.stones.find(s=>s.t===3)'],['g.stones[0]','g.stones[1]'],['g.stones.find(s=>s.orb===1)','g.stones.find(s=>s.t===4)'],['g.stones.find(s=>s.orb===0)','g.foes[0]']];
for(let i=0;i<5;i++){for(let k=0;k<6;k++){const t=await st();if(!t||t.i!==i||t.w)break;await p.waitForTimeout(350);const a=await xy(S[i][0]);if(!a)continue;await p.mouse.move(...a);await p.mouse.down();for(let j=1;j<=8;j++){const z=await xy(S[i][1]);if(!z)break;await p.mouse.move(a[0]+(z[0]-a[0])*j/8,a[1]+(z[1]-a[1])*j/8);await p.waitForTimeout(50)}const z=await xy(S[i][1]);if(z)await p.mouse.move(...z);await p.waitForTimeout(150);if(out)await p.screenshot({path:`${out}/ld${i}.jpg`,type:'jpeg'});await p.mouse.up();await p.waitForTimeout(150)}
 const t=await st();ok('練習の段'+(i+1),!t||t.i>i||t.w);if(i===0||i===2)ok('生まれた石が残る'+(i+1),await p.evaluate(k=>HOSHI.G.stones.map(s=>s.orb).join()===String(k),i/2));for(let k=0;k<70;k++){const t=await st();if(!t||t.i>i)break;await p.waitForTimeout(120)}}
const fin=await p.evaluate(()=>({T:!!HOSHI.T,ld:HOSHI.G.ld,tut:HOSHI.G.tut,seen:HOSHI.store.tutLd}));ok('練習のあと本番へ',!fin.T&&fin.ld&&!fin.tut&&fin.seen);
console.log(bad.length?'NG '+bad.join('・'):`ok（きまり${Object.keys(rule).length}・練習5段）`,err.length?err:'no errors');await b.close();process.exit(bad.length||err.length?1:0)})()
