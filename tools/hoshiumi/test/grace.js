// 真理の恵み：かかる条件・効き目・時間・保存・初めての説明。node tools/hoshiumi/test/grace.js
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const err=[],bad=[];const p=await b.newPage({viewport:{width:390,height:760}});p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{window.__hold=true});await p.goto('file://'+path.join(__dirname,'../../../hoshiumi.html'));await p.waitForTimeout(300);
const rule=await p.evaluate(()=>{HOSHI.store.tut=1;HOSHI.newGame();const Gm=HOSHI.G.constructor,o={};let sd=7;const rng=()=>((sd=Math.imul(sd,1664525)+1013904223|0)>>>0)/4294967296;
 const mk=()=>{const g=new Gm(390,844,74,62,rng,4,true);g.stones=[];g.calm=99;g.due=0;g.spawnT=99;return g},at=(s,x,y)=>{s.x=x;s.y=y;s.born=1;return s},run=(g,t)=>{for(let i=0;i<t*60;i++)g.step(1/60)};
 let g=mk();g.join(at(g.add(2,3),90,200),at(g.add(2,3),95,200));o.合成でかかる=g.bless.join()==='0,0,15,0';
 run(g,14.5);o.続く=g.bless[2]>0;run(g,1);o.切れる=g.bless[2]===0;
 g=mk();g.join(at(g.add(2,2),90,200),at(g.add(2,2),95,200));o.光核ではかからない=!g.bless.some(Boolean);
 g=mk();for(let i=0;i<3;i++)g.grace(1,0,0);o.延びるのは30秒まで=g.bless[1]===30;
 g=mk();const q=at(g.add(0,3),90,200),l=at(g.addOrb(0),92,200);g.use(l,q);o.光で育てた真理でも=g.bless[0]===15;
 g=mk();const d=at(g.add(0,4),90,200),k=at(g.addOrb(1),92,200);g.use(k,d);o.闇の反転ではかからない=!g.bless.some(Boolean);
 // 火
 g=mk();at(g.addFoe(1,1),60,120);const f2=at(g.addFoe(1,3),300,120);g.grace(0,0,0);o.火は空の混沌を弱める=g.foes.length===1&&f2.t===2;
 const reach=w=>{const g=mk();if(w)g.bless[0]=9;const s=at(g.add(2,1),190+140,300);g.burst(at(g.add(0,1),190,300),at(g.add(1,1),192,300));return s.ex>0};o.火で対消滅が広がる=reach(1)&&!reach(0);
 // 水
 const fall=w=>{const g=mk(),f=at(g.addFoe(0,1),195,60);if(w)g.bless[1]=9;const y=f.y;run(g,2);return f.y-y};o.水で遅くなる=Math.abs(fall(1)/fall(0)-.45)<.05;
 g=mk();const w=at(g.addFoe(0,1),195,200);g.grace(1,0,0);run(g,1);o.水は押し戻す=w.y<200;
 // 風
 const meet=w=>{const g=mk();if(w)g.bless[2]=9;at(g.add(3,1,.5,0),330,400);at(g.add(3,1,.5,.3),330,500);run(g,4);return g.stones.length};o.風で寄り合って合成=meet(1)===1&&meet(0)===2;
 // 土
 const rich=w=>{let n=0;for(let i=0;i<40;i++){const g=mk();if(w)g.bless[3]=9;g.spawnT=0;g.step(1/60);n+=g.stones[0].t===2}return n};o.土で輝石が増える=rich(1)>12&&rich(0)===0;
 // 大いなる混沌には効かない
 g=mk();g.eclipse();const bs=g.boss,t0=bs.t;g.grace(0,0,0);g.grace(1,0,0);o.大蝕のボスは変わらない=bs.t===t0&&!bs.push;
 // 保存
 g=mk();g.bless=[0,8,0,0];const sv=g.pack(),n=mk();n.load(sv);o.保存で残る=n.bless[1]===8;delete sv.bless;n.load(sv);o.前の版の続きも読める=n.bless.join()==='0,0,0,0';
 g=mk();g.tut=1;g.grace(0,0,0);o.練習ではかからない=!g.bless.some(Boolean);return o});
for(const k in rule)if(!rule[k])bad.push(k);
// 画面：初めてだけ説明が出る。札は恵みのあいだだけ
const ui=await p.evaluate(()=>{const G=HOSHI.G,vis=()=>[...document.querySelectorAll('#bless div')].map(d=>+!d.hidden).join(''),call=()=>document.querySelector('#call .big')?.textContent,up=n=>{for(let i=0;i<n;i++)HOSHI.update(1/60)};const r={a:vis()};G.grace(3,195,300);up(2);r.b=vis();r.c=call();document.querySelector('#call').innerHTML='';G.grace(3,195,300);up(2);r.d=call();r.met=HOSHI.store.met.join();G.foes.length=0;G.foeT=1e9;G.bless[3]=.5;up(120);r.e=vis();
 HOSHI.help();r.h=[...document.querySelectorAll('#graces span')].map(x=>/まだ/.test(x.textContent)?0:1).join('');return r});
const want={a:'0000',b:'0001',c:'土の恵み',d:undefined,met:'0,0,0,1',e:'0000',h:'0001'};for(const k in want)if(ui[k]!==want[k])bad.push(k+':'+ui[k]);
console.log(bad.length?'NG '+bad.join('・'):`ok（きまり${Object.keys(rule).length}・画面${Object.keys(want).length}）`,err.length?err:'no errors');await b.close();process.exit(bad.length||err.length?1:0)})()
