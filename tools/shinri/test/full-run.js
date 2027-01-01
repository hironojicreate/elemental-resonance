// 画面の操作だけで何局も最後まで遊び、盤の見た目と局面の数が食い違わないことを確かめる。途中で開き直して続きから遊ぶ。
// node tools/shinri/test/full-run.js [幅 高さ 局数]
const {chromium}=require('playwright'),path=require('path');const [W=390,H=780,NG=4]=process.argv.slice(2).map(Number);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:H}});const p=await c.newPage();let err=0;p.on('pageerror',e=>{err++;console.log('ERR',e.stack.slice(0,500))});
await p.addInitScript(()=>{window.__fast=12});const url='file://'+path.resolve(__dirname,'../../../shinri/index.html');await p.goto(url);
const tally={put:0,ann:0,dark:0,pure:0,pass:0,drag:0,ends:[]};
for(let g=0;g<NG;g++){await p.click('#lv'+g%3);await p.click('#bNew');let turns=0,re=false;
 for(;;){await p.waitForFunction(()=>!__sz.busy||!document.getElementById('act').hidden||!document.getElementById('end').hidden,null,{timeout:20000});
  const bad=await p.evaluate(()=>{const G=__sz.G,s=G.s,E=SZ,e=[];for(let i=0;i<3;i++){const n=G.pile[i].filter(c=>!c.side),t=n[n.length-1];if(n.length!==s[E.N+i])e.push('枚数'+i);if(n.length&&(t.by!==s[E.O+i]||G.own[i]!==s[E.O+i]||G.el[i]!==s[E.E+i]))e.push('持ち主か元素'+i);if(!!G.pile[i].find(c=>c.k===6)!==!!s[E.SH+i])e.push('守り'+i)}
   for(const q of[0,1])for(let k=0;k<7;k++)if(G.hand[q].filter(c=>c.k===k).length!==s[E.H+7*q+k])e.push('手札'+q+k);for(let k=0;k<7;k++)if(G.deck.filter(c=>c.k===k).length!==s[E.D+k])e.push('山札'+k);
   if(s[E.T]===0&&!SZ.over(s)){const M=__sz.M();for(const c of G.hand[0]){const r=c.el.getBoundingClientRect();if(r.left<-12||r.right>innerWidth+12)e.push('手札がはみ出す')}}return e});
  if(bad.length){err++;console.log('食い違い',bad)}
  if(await p.isVisible('#end')){tally.ends.push(await p.textContent('#eT')+turns);break}
  if(await p.isVisible('#act')){tally.pass++;await p.click('#act');turns++;continue}
  if(!re&&turns===3&&g%2===0){re=true;await p.reload();await p.click('#bCont');continue}
  const m=await p.evaluate(()=>{const L=__sz.legal.filter(m=>m.ty!=='pass'),want={};L.forEach(m=>(want[m.ty]=want[m.ty]||[]).push(m));const ks=Object.keys(want),t=ks[Math.random()*ks.length|0],m=want[t][Math.random()*want[t].length|0];const need=[0,0,0,0,0,0,0];if(m.k)need[m.e]+=m.k;need[4]+=m.l;need[5]+=m.d;if(m.ty==='pure')need[6]=1;const cs=[];for(const c of __sz.G.hand[0])if(need[c.k]>0){need[c.k]--;cs.push(c)}
   window.__cs=cs;return{ty:m.ty,s:m.s,n:cs.length,i:cs.map(c=>__sz.G.hand[0].indexOf(c)),at:__sz.exact().length}});
  tally[m.ty]++;turns++;await p.waitForTimeout(60);
  // 重なった札のうち、指の届く（見えている）点を探して押す。見つからなければ不合格
  // 早送りでも札の動きは等倍なので、止まるのを待ってから押す
  const tap=i=>p.evaluate(async i=>{await Promise.all(__sz.G.hand[0].flatMap(c=>c.el.getAnimations()).map(a=>a.finished.catch(()=>0)));const el=__sz.G.hand[0][i].el,r=el.getBoundingClientRect();for(let x=r.left+6;x<r.right;x+=5)for(let y=r.top+30;y<Math.min(r.bottom,innerHeight)-6;y+=20)if([0,9].every(d=>document.elementFromPoint(x+d,y)?.closest('.card')===el))return[x+4,y];throw Error('手札'+i+'が隠れて押せない')},i);
  const dragIt=m.n===1&&turns%3===0;if(dragIt){tally.drag++;const[x,y]=await tap(m.i[0]);const q=await p.evaluate(s=>{const M=__sz.M();return[M.cx+(s-1)*M.gap,M.y0+M.ch*.6]},m.s);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move((x+q[0])/2,(y+q[1])/2,{steps:3});await p.mouse.move(q[0],q[1],{steps:3});await p.mouse.up()}
  else for(const i of m.i){const[x,y]=await tap(i);await p.mouse.click(x,y);await p.waitForTimeout(45)}
  if(await p.evaluate(()=>!__sz.busy)){const ok=await p.evaluate(m=>{const i=__sz.exact().filter(x=>x.s===m.s).findIndex(x=>x.ty===m.ty);const q=document.querySelectorAll('.seat')[m.s].querySelectorAll('button')[i];if(!q)return[...__sz.sel].map(c=>c.k);const r=q.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,1]},m);if(ok[2]!==1){err++;console.log('押せない',m,ok);await b.close();process.exit(1)}await p.mouse.click(ok[0],ok[1]);if(await p.evaluate(()=>!__sz.busy)){err++;console.log('座を押しても進まない',m)}}}
 await p.click('#bHome')}
console.log(W+'×'+H,JSON.stringify(tally),await p.textContent('#rec'),err?'不合格 '+err:'合格');await b.close();process.exit(err?1:0)})();
