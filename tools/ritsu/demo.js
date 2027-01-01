const {E,battle}=require('./bots.js');let id=0;const el=(e,n,e2,n2)=>({id:++id,k:'el',e,n,...(e2!=null?{e2,n2}:{})}),sp=k=>({id:++id,k});
const D0=()=>{const d=[];for(let e=0;e<4;e++)d.push(el(e,1),el(e,2),el(e,2));return d};
const f=(e,atk,hp,x)=>({e,atk,hp,...x});
const B=[[f(0,2,4),f(0,3,6),f(2,3,9)],[f(2,3,8),f(0,5,12),f(3,4,10),f(0,5,16)],[f(3,5,12),f(2,5,16),f(0,5,36,{rise:1})]];
for(const b of ['rand','greedy','read']){const N=b==='read'?40:400,w=[0,0,0],L=[0,0,0],T=[0,0,0],tu=[0,0,0],R=[0,0,0];let n=[0,0,0];for(let s=0;s<N;s++){const r=E.mulberry(s*77+5);let hp=30;const d=D0();let sk=[null,null,null,null];
 for(let j=0;j<3;j++){if(j===1){d.push(sp(['light','dark','pure'][s%3]));sk=[{u:'grow',l:'spark'},null,null,null]}if(j===2){d.push([el(0,3),el(1,2,3,2),el(2,3)][s%3]);sk=s%2?[{u:'grow',l:'spark'},null,null,{u:'free',l:'heal'}]:[{u:'grow',l:'heal'},null,null,{u:'free',l:'spark'}]}
  const S=battle(b,{deck:d,foes:B[j],hp,maxHp:30,skills:sk,rnd:r});n[j]++;w[j]+=S.over===1;L[j]+=S.st.hurt;T[j]+=S.turn;tu[j]+=S.tune/Math.max(1,S.calm);R[j]+=S.st.ring;if(S.over!==1)break;hp=Math.min(30,S.hp+10)}}
 console.log(b.padEnd(6),[0,1,2].map(j=>`戦${j+1} 勝${(w[j]/N*100).toFixed(0)}% 傷${(L[j]/n[j]).toFixed(1)} 手番${(T[j]/n[j]).toFixed(1)} 調律${(tu[j]/n[j]*100).toFixed(0)}% 律${(R[j]/n[j]).toFixed(1)}`).join(' ｜ '))}
