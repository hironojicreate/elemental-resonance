// 真理の座：きまりと相手の思考。画面からも node からも読む。
// 札の種類：0火 1水 2風 3土 4光 5闇 6無垢。反対の元素は k^1。
(function(root){
const DECK=[8,8,8,8,3,3,2],HAND=5,SEATS=3,WIN=2,TOP=4;
// 局面は数だけの配列：座ごとの 元素・枚数・持ち主・守り・決着、手札の数、山札の数、取った座、手番、見送り
const E=0,N=3,O=6,SH=9,DN=12,H=15,D=29,W=36,T=38,P=39,LEN=40;
const sum=(s,o)=>{let n=0;for(let i=0;i<7;i++)n+=s[o+i];return n};
const opp=e=>e^1;
function over(s){return s[W]>=WIN||s[W+1]>=WIN||s[P]>=2}
// 0=先に書いた側（人）の勝ちなら1、負けなら0、引き分け.5
function score(s){let a=s[W]*100,b=s[W+1]*100;if(s[W]>=WIN)return 1;if(s[W+1]>=WIN)return 0;for(let i=0;i<SEATS;i++)if(!s[DN+i]&&s[N+i])s[O+i]?b+=s[N+i]:a+=s[N+i];return a>b?1:a<b?0:.5}
// 手：{s:座, ty:'put'|'ann'|'pure'|'dark'|'pass', e:元素, k:元素の枚数, l:光の枚数, d:闇を先に使う}
function moves(s,all){const m=[],p=s[T],h=H+7*p,L=s[h+4],dk=s[h+5]?1:0;
 for(let i=0;i<SEATS;i++){if(s[DN+i])continue;const n=s[N+i];
  if(!n){for(let e=0;e<4;e++)for(let k=1;k<=s[h+e]&&k<=TOP;k++)for(let l=0;l<=L&&k+l<=TOP;l++)m.push({s:i,ty:'put',e,k,l,d:0});continue}
  const mine=s[O+i]===p;if(s[SH+i]&&!mine)continue;
  for(let d=0;d<=dk;d++){const e=s[E+i]^d,r=e^1;
   for(let l=0;l<=L;l++)for(let k=0;k<=s[h+e];k++)if(k+l>0&&n+k+l<=TOP)m.push({s:i,ty:'put',e,k,l,d});
   if(!mine)for(let l=0;l<=L&&l<=n;l++){const k=n-l;if(k<=s[h+r]){m.push({s:i,ty:'ann',e:r,k,l,d});if(!all)break}}}
  if(dk)m.push({s:i,ty:'dark',e:0,k:0,l:0,d:1});
  if(mine&&s[h+6]&&!s[SH+i])m.push({s:i,ty:'pure',e:0,k:0,l:0,d:0})}
 if(!m.length)m.push({s:0,ty:'pass',e:0,k:0,l:0,d:0});return m}
// 手番を終えるところまで進める。引く札は draw(s) が選ぶ（-1 なら引かない）
function step(s,m,draw){const p=s[T],h=H+7*p,i=m.s;s[h+5]-=m.d;s[h+4]-=m.l;s[h+m.e]-=m.k;
 if(m.d)s[E+i]^=1;
 if(m.ty==='put'){s[E+i]=m.e;s[N+i]+=m.k+m.l;s[O+i]=p;if(s[N+i]>=TOP){s[DN+i]=1;s[W+p]++;s[SH+i]=0}}
 else if(m.ty==='ann'){s[N+i]=0;s[E+i]=-1;s[O+i]=-1;s[SH+i]=0}
 else if(m.ty==='pure'){s[h+6]--;s[SH+i]=1}
 const left=sum(s,D);s[P]=m.ty==='pass'&&!left?s[P]+1:0;
 const c=draw?draw(s,left):-1;if(c>=0){s[D+c]--;s[h+c]++}
 s[T]=1-p;for(let j=0;j<SEATS;j++)if(s[SH+j]&&s[O+j]===s[T])s[SH+j]=0;return c}
const rndDraw=(s,n)=>{if(!n)return -1;let r=Math.random()*n|0;for(let i=0;i<7;i++){if(r<s[D+i])return i;r-=s[D+i]}return -1};
// ---- 相手の思考。相手は人の手札を見ない（見せてもらった札だけ知っている） ----
const RISK=[1,.62,.28,.1,.03];
function value(s,p){if(s[W+p]>=WIN)return 100;if(s[W+1-p]>=WIN)return -100;const h=H+7*p;let v=(s[W+p]-s[W+1-p])*10;
 for(let i=0;i<SEATS;i++)if(!s[DN+i]&&s[N+i]){const need=TOP-s[N+i],mine=s[O+i]===p,me=need<=s[h+s[E+i]]+s[h+4]?1:.25*RISK[need],op=s[SH+i]&&mine?0:RISK[need];v+=5.6*(1-op)*me-7*op+(mine?.5:-.5)*s[N+i]}
 return v+.8*s[h+4]+.4*s[h+5]+.5*s[h+6]}
function rate(s,ms){const p=s[T];return ms.map(m=>{const q=s.slice();step(q,m);return value(q,p)})}
function soft(ms,v,t){let mx=-1e9;for(const x of v)mx=Math.max(mx,x);let z=0;const w=v.map(x=>{const y=Math.exp((x-mx)/t);z+=y;return y});let r=Math.random()*z;for(let i=0;i<w.length;i++)if((r-=w[i])<=0)return ms[i];return ms[ms.length-1]}
const careful=(s,t)=>{const ms=moves(s);return ms.length<2?ms[0]:soft(ms,rate(s,ms),t)};
// やさしい：危険を考えず、育てる・奪う・消すを素直に選ぶ
function simple(s){const p=s[T],ms=moves(s);let b=ms[0],bv=-1e9;for(const m of ms){const n=s[N+m.s],his=n&&s[O+m.s]!==p;let v=Math.random()*1.6-m.l*.5-m.d;
  if(m.ty==='put')v+=(n+m.k+m.l)*2+(his?2:0);else if(m.ty==='ann')v+=n*2;else if(m.ty==='pure')v+=n>1?5:0;else v-=3;if(v>bv){bv=v;b=m}}return b}
// 見えない札（山札＋人の手札）を混ぜ直して、あり得る手札を作る
function guess(s,known){const q=s.slice(),o=1-s[T],h=H+7*o;let need=sum(q,h);for(let i=0;i<7;i++){const k=Math.min(known?known[i]:0,q[h+i]);q[D+i]+=q[h+i]-k;q[h+i]=k;need-=k}
 let n=sum(q,D);while(need-->0){const c=rndDraw(q,n--);q[D+c]--;q[h+c]++}return q}
function deep(s,known,K){const p=s[T],ms=moves(s);if(ms.length<2)return ms[0];const v=rate(s,ms),top=ms.map((m,i)=>[v[i],m]).sort((a,b)=>b[0]-a[0]).slice(0,10).map(x=>x[1]),w=top.map(()=>0);
 for(let k=0;k<K;k++){const g=guess(s,known);top.forEach((m,i)=>{const q=g.slice();step(q,m,rndDraw);let c=0;while(!over(q)&&c++<120)step(q,careful(q,.7),rndDraw);const r=score(q);w[i]+=p?1-r:r})}
 return top[w.indexOf(Math.max(...w))]}
function think(s,level,known){return level===0?simple(s):level===1?careful(s,.25):deep(s,known,200)}
function empty(){const s=new Int8Array(LEN);for(let i=0;i<SEATS;i++){s[E+i]=-1;s[O+i]=-1}return s}
const SZ={DECK,HAND,SEATS,WIN,TOP,E,N,O,SH,DN,H,D,W,T,P,LEN,sum,opp,over,score,moves,step,rndDraw,think,empty,simple,careful,deep};
if(typeof module!=='undefined')module.exports=SZ;root.SZ=SZ;
})(typeof window!=='undefined'?window:globalThis);
