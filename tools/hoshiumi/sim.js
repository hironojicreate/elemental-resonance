// 創星譜の早送り。腕前の違うボットで、誕生までの割合・時間・当たった数を測る。
// LVL=見つけた星の数 LD=光と闇があるか（なければ、星4つから） BL=0 で真理の恵みなし BOT=ゆっくり,上手な人 で腕前を絞る。node tools/hoshiumi/sim.js [局数]
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(process.env.SRC||path.join(__dirname,'../../hoshiumi.html'),'utf8');
const C=new Function(src.split('/*CORE*/')[1].split('/*/CORE*/')[0]+';return{Game,starOf,magOf,VAL,OPP,BOONS,STARS,AGES}')();
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const N=+process.argv[2]||40;
// think＝次の石をつかむまでの間、v＝指の速さ、grow＝どの段階まで育てて捧げるか、aim＝狙う元素の割合
const LVL=+process.env.LVL||0,LD=process.env.LD!=null?!!+process.env.LD:LVL>=4; // 見つけた星の数（0〜15）
const BOTS={ゆっくり:{think:2.4,v:260,grow:2,guard:.4},はじめて:{think:1.3,v:330,grow:2,guard:.45},なれた人:{think:.7,v:560,grow:3,guard:.6},上手な人:{think:.4,v:800,grow:3,guard:.75}};
function play(b,seed,aim){const R=rnd(seed),g=new C.Game(390,844,74,62,R,LVL,LD);let made=0;const gr=g.grace.bind(g);g.grace=(...a)=>{made++;if(process.env.BL!=='0')gr(...a)};let wait=1,tg=null;const dt=1/60;let falls=0,ageT=[],last=0;
 for(let i=0;i<60*1500;i++){g.ev.length=0;
  if(g.mode==='won')return{ok:1,falls,time:g.time,hits:g.hits,best:g.best,used:g.used,made,mag:C.magOf(g),star:C.starOf(g.pow,g.truths).n,ageT};
  if(g.mode==='lost'){falls++;if(falls>12)return{ok:0,falls,time:g.time,hits:g.hits,best:g.best,at:g.boss?5:g.age+1,ageT};g.load(g.save);tg=null;g.held.clear();continue}
  if(g.mode==='gift'){ageT.push(g.time-last);last=g.time;const p=aim?g.giftOf.find(x=>x==='deepen'):0;g.choose(p||g.giftOf[Math.floor(R()*3)]);tg=null;continue}
  const h=g.held.get(1);const W=e=>!aim||aim.includes(e);
  if(h&&h.s.orb>=0){const ok=g.stones.includes(tg)||g.foes.includes(tg);if(!ok){g.release(1);tg=null;wait=b.think;g.step(dt);continue}
   const dx=tg.x-h.x,dy=tg.y-h.y,d=Math.hypot(dx,dy),m=Math.min(d,b.v*dt);g.move(1,h.x+dx/(d||1)*m,h.y+dy/(d||1)*m);if(Math.hypot(h.s.x-tg.x,h.s.y-tg.y)<14){g.release(1);tg=null;wait=b.think}g.step(dt);continue}
  if(h){ // 目的へ動かす
   let x=g.cx,y=g.cy;if(tg&&tg!=='star'){if(!g.stones.includes(tg)&&!g.foes.includes(tg)||!g.react(h.s,tg)){g.release(1);wait=b.think;tg=null;g.step(dt);continue}x=tg.x;y=tg.y}
   const dx=x-h.x,dy=y-h.y,d=Math.hypot(dx,dy),m=Math.min(d,b.v*dt);g.move(1,h.x+dx/(d||1)*m,h.y+dy/(d||1)*m);
   if(tg==='star'&&Math.hypot(h.s.x-g.cx,h.s.y-g.cy)<g.R*.6){g.release(1);wait=b.think;tg=null}
  }else{if(tg){tg=null;wait=b.think}wait-=dt;if(wait<=0){
   let pick=null;const D=(a,c)=>Math.hypot(a.x-c.x,a.y-c.y);
   const foes=g.foes.filter(f=>!f.boss&&f.born>.6).sort((a,c)=>D(a,g)-D(c,g));
   const boss=g.boss;if(boss){const s=g.stones.find(s=>s.t===4&&C.OPP[s.e]===boss.e);if(s)pick=[s,boss]}
   if(!pick)for(const f of foes){if(Math.hypot(f.x-g.cx,f.y-g.cy)>g.fh/2*b.guard+g.R)continue;const s=g.stones.filter(s=>g.react(s,f)).sort((a,c)=>D(a,f)-D(c,f))[0];if(s){pick=[s,f];break}}
   // 光と闇：いちばん得をする石へ
   if(!pick&&LD){const need=boss?C.OPP[boss.e]:-1;let best=null;for(const q of g.stones)if(q.orb>=0)for(const s of g.stones){if(s.e<0)continue;let v=0;if(q.orb===0){if(s.t<4&&(boss?s.e===need:W(s.e)))v=C.VAL[s.t+1]-C.VAL[s.t]}else if(boss?s.e===boss.e:aim&&!W(s.e)&&W(C.OPP[s.e])&&s.t>2)v=C.VAL[s.t];if(v>4&&(!best||v>best[2]))best=[q,s,v]}if(best)pick=best}
   if(!pick){const keep=s=>boss&&s.e===C.OPP[boss.e];
    const top=g.stones.filter(s=>s.e>=0&&s.t>=b.grow&&!keep(s)&&(!aim||aim.includes(s.e))).sort((a,c)=>c.t-a.t)[0];
    if(top&&!boss)pick=[top,'star'];else{let best=1e9;for(const s of g.stones)for(const o of g.stones){const r=g.react(s,o);if(!r)continue;if(r===2&&(keep(s)||keep(o)))continue;
      let c=D(s,o)+(r===2?(aim&&(!W(s.e)||!W(o.e))?(s.t===3&&LD&&!W(s.e)&&!W(o.e)?-100:260):g.rings<g.maxR?60:160):0)-s.t*40-(keep(s)?400:0)+(aim&&r===1&&!W(s.e)?-10:0);if(c<best){best=c;pick=[s,o]}}}}
   if(pick&&g.stones.includes(pick[0])){g.held.set(1,{s:pick[0],x:pick[0].x,y:pick[0].y});pick[0].ex=0;tg=pick[1]}else wait=.2}}
  g.step(dt)}
 return{ok:0,falls,time:g.time,hits:g.hits,best:g.best,at:g.boss?5:g.age+1,ageT}}
const avg=(a,f)=>a.length?(a.reduce((s,x)=>s+f(x),0)/a.length):NaN;
const ONLY=process.env.BOT&&process.env.BOT.split(',');
for(const[n,b]of Object.entries(BOTS).filter(x=>!ONLY||ONLY.includes(x[0])))for(const aim of n==='上手な人'?[null,[1],[0,3]]:[null]){const r=[];for(let i=0;i<N;i++)r.push(play(b,i*77+5,aim));const w=r.filter(x=>x.ok),c={};w.forEach(x=>c[x.star]=(c[x.star]||0)+1);
 console.log(`${n}${aim?'（狙い '+aim.map(e=>'火水風土'[e])+'）':''}: 誕生${w.length}/${N} 砕けず${w.filter(x=>!x.falls).length} 時間${(avg(w,x=>x.time)/60).toFixed(1)}分 砕けた${avg(r,x=>x.falls).toFixed(1)}回 当たり${avg(r,x=>x.hits).toFixed(1)} 真理${avg(w,x=>x.made).toFixed(1)} 最長連鎖${avg(r,x=>x.best).toFixed(1)} ${LD?`光${avg(w,x=>x.used[0]).toFixed(1)}闇${avg(w,x=>x.used[1]).toFixed(1)} `:''}等級${[1,2,3].map(m=>w.filter(x=>x.mag===m).length)} 時代${[0,1,2].map(i=>avg(r.filter(x=>x.ageT[i]),x=>x.ageT[i]).toFixed(0))}秒`,JSON.stringify(c),r.filter(x=>!x.ok).map(x=>x.at).join())}
