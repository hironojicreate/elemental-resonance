// 一コマずつ本当に描きながら、ボットで星を創りきる。どのできごとの直後の一コマも描けて、止まらないことを確かめる。
// node tools/hoshiumi/test/loop.js [ほかの版の html]
const {chromium}=require('playwright'),path=require('path');const file=path.resolve(process.argv[2]||path.join(__dirname,'../../../hoshiumi.html'));
(async()=>{const b=await chromium.launch();const bad=[];
// 1. 画面のくり返しの中で真理を作っても、時間が進み続ける（四元素とも。初めての説明が出るときも、二度目も）
const real=async()=>{const p=await b.newPage({viewport:{width:1052,height:734}});p.on('pageerror',e=>bad.push('本番 '+e.message));await p.goto('file://'+file);await p.waitForTimeout(300);await p.evaluate(()=>{HOSHI.store.tut=1;HOSHI.newGame()});
 for(const e of[0,1,2,3,1]){await p.evaluate(e=>{const g=HOSHI.G,a=g.add(e,3),c=g.add(e,3);a.x=300;a.y=500;c.x=302;c.y=500;g.join(a,c)},e);await p.waitForTimeout(250);const t=await p.evaluate(()=>HOSHI.G.t);await p.waitForTimeout(350);if(await p.evaluate(()=>HOSHI.G.t)<=t)bad.push('止まった '+'火水風土'[e])}await p.close()};
// 2. 早送り。1コマ進めるたびに 2D の絵を描き、惑星と石はときどき描く
const auto=async(seed,w,h,lazy)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>bad.push('早送り '+e.message));await p.addInitScript(()=>{window.__hold=true});await p.goto('file://'+file);await p.waitForTimeout(200);
 const r=await p.evaluate(([seed,lazy])=>{let sd=seed;const R=()=>((sd=Math.imul(sd,1664525)+1013904223|0)>>>0)/4294967296;const seen={},fail=[];Object.assign(HOSHI.store,{tut:1,tutLd:1,early:1});HOSHI.newGame();const real=Date.now();let n=0,G=HOSHI.G,tg=null,forced=0,won=0,lost=0,stars=0;
  const hook=g=>{const em=g.emit.bind(g);g.emit=(k,o)=>{seen[k+(k==='grace'?o.e:'')]=(seen[k+(k==='grace'?o.e:'')]||0)+1;em(k,o)}};hook(G);
  while(Date.now()-real<28000){let g=HOSHI.G;n++;if(g.mode==='won'&&++won>120){won=forced=0;tg=null;stars++;HOSHI.scene='play';HOSHI.newGame();g=HOSHI.G;hook(g)}
   if(g.mode==='gift')g.choose(g.giftOf[0]);
   // 当たる・ひびが入る・砕けるは、ボットの運に任せず起こす
   if(lazy&&g.mode==='play'){if(n%5000===1000&&!g.boss){const f=g.addFoe(0,2);f.x=g.cx;f.y=g.cy-g.R-20}if(n%5000===1800){g.addFoe(1,3);g.grace(0,g.cx,g.cy)}if(n%5000===2500)g.fall('試し')}
   if(g.mode==='lost'&&++lost>40){lost=0;g.load(g.save);tg=null}
   if(g.mode==='play'){const h=g.held.get(1);if(h&&tg&&(tg==='star'||g.stones.includes(tg)||g.foes.includes(tg))){const x=tg==='star'?g.cx:tg.x,y=tg==='star'?g.cy:tg.y;g.move(1,x,y);if(Math.hypot(h.s.x-x,h.s.y-y)<12){g.release(1);tg=null}}
    else{if(h)g.release(1);tg=null;const S=g.stones.slice().sort(()=>R()-.5);let pk=null;for(const s of S){if(s.orb>=0){const q=S.find(o=>!(o.orb>=0)&&o.t<4&&o!==s);if(q&&R()<.3){pk=[s,q];break}continue}if(s.t===4&&!g.boss&&R()<.7){pk=[s,'star'];break}const o=[...g.foes,...S].find(o=>{const k=g.react(s,o);return k===1&&!o.boss||k===2&&(o.foe||s.t===3||R()<.08)});if(o){pk=[s,o];break}}
     if(pk&&R()>lazy){tg=pk[1];g.held.set(1,{s:pk[0],x:pk[0].x,y:pk[0].y})}}
    // 大蝕まで来たら、逆さの真理を渡して誕生まで進める
    if(g.boss&&++forced===400){const a=g.add([1,0,3,2][g.boss.e],4);a.x=g.boss.x;a.y=g.boss.y;tg=null;g.held.clear();g.held.set(1,{s:a,x:a.x,y:a.y});tg=g.boss}}
   try{HOSHI.update(1/30);HOSHI.drawFX();if(n%60===0)HOSHI.drawGL()}catch(e){fail.push(e.message);if(fail.length>3)break}}
  return{n,seen,fail,stars}},[seed,lazy]);await p.close();r.fail.forEach(f=>bad.push('描けない '+f));return r};
const rs=(await Promise.all([real(),auto(11,1052,734,0),auto(29,390,760,.93),auto(47,360,640,.97)])).slice(1);const all={};for(const r of rs)for(const k in r.seen)all[k]=(all[k]||0)+r.seen[k];
for(const k of['merge','burst','give','grace0','grace1','grace2','grace3','orb','use','break','crack','hit','ring','age','eclipse','fall','birth'])if(!all[k])bad.push('出なかった '+k);
console.log(rs.map(r=>r.n+'コマ 星'+r.stars).join(' / '),JSON.stringify(all));console.log(bad.length?'NG '+[...new Set(bad)].join('・'):'ok');await b.close();process.exit(bad.length?1:0)})()
