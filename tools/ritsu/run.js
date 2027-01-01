const {E,battle}=require('./bots.js');
let id=0;const el=(e,n,e2,n2)=>({id:++id,k:'el',e,n,...(e2!=null?{e2,n2}:{})}),sp=k=>({id:++id,k});
const deck0=()=>{const d=[];for(let e=0;e<4;e++)d.push(el(e,1),el(e,2),el(e,2));return d};
// 国 L（0火 1水 2風 3土）、何番目に訪れたか k、戦 j
function foes(L,k,j,r,T){const o=[];const n=j===2?2:3+(k>1?1:0);const base=T.hp[k]*(j===2?1:1),atk=T.atk[k];
 for(let i=0;i<n;i++){const e=r()<.55?L:Math.floor(r()*4);const h=Math.round(base*(.7+.2*i+.25*j+r()*.25));const a=Math.max(1,Math.round(atk*(.75+.15*i+.15*j+r()*.3)));o.push({e,atk:a,hp:h})}
 if(j===2){const h=Math.round(base*T.boss);o.push({e:L,atk:Math.round(atk*1.35),hp:h,rise:L===0?1:0,shell:L===3?Math.round(base*.45):0,lord:1});}
 return o}
const FIN=[[0,7,16],[1,8,36],[2,9,64],[3,10,81]];
function pickCard(S,bot,r,k){const hi=[3,3,4,4][k];const opts=[];for(let i=0;i<3;i++){const x=r();if(x<.62)opts.push(el(Math.floor(r()*4),hi-(r()<.4?1:0)));else if(x<.74){const a=Math.floor(r()*2),b=2+Math.floor(r()*2);opts.push(el(a,hi-1,b,hi-2>0?hi-2:1))}else opts.push(sp(['light','dark','pure'][Math.floor(r()*3)]))}
 if(bot==='rand')return opts[0];const sum=[0,0,0,0];S.deck.forEach(c=>{if(c.k==='el'){sum[c.e]+=c.n;if(c.e2!=null)sum[c.e2]+=c.n2}});const sc=c=>c.k==='el'?c.n+(c.n2||0)*.9-(sum[c.e]-Math.min(...sum))*.12:3.6;return opts.sort((a,b)=>sc(b)-sc(a))[0]}
const US=['grow','free','guard','even','tune','dawn'],LS=['spark','heal','draw','soil','dusk'];
function run(bot,seed,T,opt={}){const r=E.mulberry(seed);const P={hp:T.max,max:T.max,deck:deck0(),sk:[null,null,null,null]};const ups=[...(opt.ups||[])],lows=[...(opt.lows||[])];
 const order=opt.order||E.shuffle([0,1,2,3],r);const log=[];let agg={tune:0,calm:0,turn:0,ring:0,rel:0,prod:0,big:0};
 const setSk=()=>{if(opt.noSk){P.sk=[null,null,null,null];return}if(opt.one){P.sk=[opt.one,null,null,null];return}for(let i=0;i<4;i++)P.sk[i]=ups[i]&&lows[i]?{u:ups[i],l:lows[i]}:null};
 const nU=()=>opt.fixU?opt.fixU:US[Math.floor(r()*6)],nL=()=>opt.fixL?opt.fixL:LS[Math.floor(r()*5)];
 if(!ups.length){ups.push(nU());lows.push(nL())}setSk();
 const fight=(fs,tag)=>{const S=battle(bot,{deck:P.deck,foes:fs,hp:P.hp,maxHp:P.max,skills:P.sk,rnd:r,K:opt.K});for(const k of['tune','calm','turn'])agg[k]+=S[k];agg.ring+=S.st.ring;agg.rel+=S.st.rel;agg.prod+=S.st.prod;agg.big=Math.max(agg.big,S.st.big);log.push([tag,S.over,P.hp-S.hp,S.turn]);P.hp=S.hp;return S.over===1};
 for(let k=0;k<4;k++){const L=order[k];for(let j=0;j<3;j++){if(!fight(foes(L,k,j,r,T),k*3+j))return{win:0,at:k*3+j,log,agg};
   P.hp=Math.min(P.max,P.hp+T.heal);
   if(!opt.noCard)P.deck.push(pickCard(P,bot,r,k));
   if(j===1)lows.push(nL());if(j===2){ups.push(nU());P.hp=Math.min(P.max,P.hp+T.rest)}setSk()}}
 P.hp=Math.min(P.max,P.hp+T.rest);
 const w=fight(FIN.map(([e,atk,hp])=>({e,atk:Math.round(atk*T.fin),hp})),12);return{win:w?1:0,at:w?13:12,log,agg,hp:P.hp}}
function many(bot,N,T,opt,s0=1){let w=0;const at=Array(14).fill(0),loss=Array(13).fill(0),cnt=Array(13).fill(0),trn=Array(13).fill(0);const A={tune:0,calm:0,turn:0,ring:0,rel:0,prod:0,big:0};for(let s=0;s<N;s++){const R=run(bot,s0+s*7919,T,opt);w+=R.win;at[R.at]++;for(const[t,o,l,n]of R.log){loss[t]+=l;cnt[t]++;trn[t]+=n}for(const k in A)A[k]+=R.agg[k]}
 return{win:(w/N*100).toFixed(0)+'%',reach:at.map((_,i)=>Math.round(at.slice(i).reduce((a,b)=>a+b,0)/N*100)).join(' '),loss:loss.map((l,i)=>cnt[i]?(l/cnt[i]).toFixed(0):'-').join(' '),turns:trn.map((l,i)=>cnt[i]?(l/cnt[i]).toFixed(1):'-').join(' '),tune:(A.tune/A.calm*100).toFixed(0)+'%',ring:(A.ring/A.turn).toFixed(1),prod:(A.prod/A.rel).toFixed(1)}}
module.exports={run,many,US,LS,foes,FIN,deck0};
if(require.main===module){const T={max:40,heal:4,rest:12,hp:[6,11,17,24],atk:[3,4.5,6,7.5],boss:2.1,fin:1};
 for(const [b,n,o,l] of [['rand',200,{},'でたらめ'],['greedy',300,{},'目の前'],['read',60,{},'読む'],['read',40,{noSk:1},'読む・律なし'],['read',40,{noCard:1},'読む・札を取らない']]){const t=Date.now();console.log(l,JSON.stringify(many(b,n,T,o)),(Date.now()-t)+'ms')}}
