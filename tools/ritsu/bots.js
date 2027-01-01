require('../../ritsu/engine.js');const E=globalThis.RT;
// 手番を読む打ち手：ひと手番の順番をすべて試し、終わりの形を点数にする
function value(S){if(S.over===1)return 1e5+S.hp*10;if(S.over===-1)return -1e5;const f=S.q[0];let work=0;for(const q of S.q)work+=6+Math.sqrt(q.hp)*4.0;
 const A=S.p[0]*S.p[1],B=S.p[2]*S.p[3];let v=S.hp*1.6-work*1.0+Math.sqrt(A)*2.2+Math.sqrt(B)*2.2+(S.p[0]+S.p[1]+S.p[2]+S.p[3])*.7+(S.veil[0]+S.veil[1]+S.veil[2]+S.veil[3])*2;v+=(S.unk||0)*.9;
 // 次の攻めに備わっているか
 if(f){const o=f.e^1;v-=Math.max(0,f.atk-S.p[o])*.5}
 for(const c of S.hand)v+=c.k==='el'?c.n*.25:1.6;return v}
function think(S,W){let best=-1e9,plan=null;const seen=new Map();
 function rec(T,path){const key=T.p.join()+'|'+T.veil.join()+'|'+T.hand.map(c=>c.id).join()+'|'+T.plays+'|'+(T.q[0]?T.q[0].hp+','+T.q[0].atk:'')+'|'+T.q.length+'|'+T.hp+'|'+T.used+T.rung+T.hush+T.fresh+(T.unk||0);if(seen.has(key))return;seen.set(key,1);
  const U=E.copy(T);E.endTurn(U);const v=W(U);if(v>best){best=v;plan=path}
  if(T.over)return;
  for(let a=0;a<2;a++)if(E.canFree(T,a)){const U=E.copy(T);E.free(U,a);rec(U,path.concat([['f',a]]))}
  if(T.plays>0){const done=new Set();T.hand.forEach((c,i)=>{const k=c.k==='el'?c.e+'-'+c.n+'-'+c.e2+'-'+c.n2:c.k;if(done.has(k))return;done.add(k);const ts=c.k==='light'||c.k==='pure'?[0,1,2,3]:[0];for(const t of ts){const U=E.copy(T);if(E.play(U,i,t))rec(U,path.concat([['p',c.id,t]]))}})}}
 const S0=E.copy(S);S0.sim=true;S0.unk=0;rec(S0,[]);return plan||[]}
function doPlan(S,plan){for(const m of plan){if(S.over)break;if(m[0]==='f'){E.free(S,m[1])}else{const i=S.hand.findIndex(c=>c.id===m[1]);if(i<0)break;const t0=S.tune;if(!E.play(S,i,m[2]))break}}}
const BOT={
 read(S){let n=0;while(!S.over&&n++<8){const h=S.hand.length,t=S.tune;const plan=think(S,value);if(!plan.length)break;// 引いた札で読み直すため、一手ずつ
   doPlan(S,plan.slice(0,1))}},
 // 目の前だけ：いちばん積が大きくなる札を出し、鎮められるなら放つ。攻めは見ない
 greedy(S){let n=0;while(!S.over&&n++<20){let did=false;for(let a=0;a<2;a++)if(E.canFree(S,a)&&S.p[a*2]*S.p[a*2+1]>=S.q[0].hp){E.free(S,a);did=true;break}if(did)continue;if(S.plays<=0)break;let b=-1,bi=-1,bt=0;S.hand.forEach((c,i)=>{for(const t of(c.k==='light'||c.k==='pure'?[0,1,2,3]:[0])){const U=E.copy(S);U.sim=true;if(!E.play(U,i,t))continue;const v=Math.max(U.p[0]*U.p[1],U.p[2]*U.p[3])+.1*(U.p[0]+U.p[1]+U.p[2]+U.p[3]);if(v>b){b=v;bi=i;bt=t}}});if(bi<0)break;E.play(S,bi,bt)}},
 rand(S){const r=S.rnd;let n=0;while(!S.over&&n++<20){const o=[];for(let a=0;a<2;a++)if(E.canFree(S,a))o.push(['f',a]);if(S.plays>0)S.hand.forEach((c,i)=>o.push(['p',i,Math.floor(r()*4)]));if(!o.length)break;const m=o[Math.floor(r()*o.length)];if(m[0]==='f')E.free(S,m[1]);else E.play(S,m[1],m[2])}},
};
function battle(bot,o,max=60){const S=E.start(o);while(!S.over&&S.turn<max){E.beginTurn(S);if(S.over)break;BOT[bot](S);E.endTurn(S)}if(!S.over)S.over=-1;return S}
module.exports={E,BOT,battle,think,value};
