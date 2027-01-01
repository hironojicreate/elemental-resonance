// きまりの試験と、相手の三段階の強さ。node tools/shinri/test/rules.js [局数]
const S=require('../../../shinri/engine.js'),assert=require('assert');
const mk=(o)=>{const s=S.empty();(o.seats||[]).forEach((c,i)=>{if(c){s[S.E+i]=c[0];s[S.N+i]=c[1];s[S.O+i]=c[2];s[S.SH+i]=c[3]||0;}});for(const p of [0,1])(o['h'+p]||[]).forEach(k=>s[S.H+7*p+k]++);(o.deck||[]).forEach(k=>s[S.D+k]++);s[S.T]=o.turn||0;return s};
const has=(s,f)=>S.moves(s,true).some(f);
{ // 奪って真理
 const s=mk({seats:[[0,2,1]],h0:[0,0,4]});const m=S.moves(s).find(m=>m.ty==='put'&&m.s===0&&m.k===2&&!m.l);S.step(s,m);assert(s[S.W]===1&&s[S.DN]===1&&s[S.O]===0&&s[S.T]===1);assert(!has(s,m=>m.s===0&&m.ty!=='pass'))}
{ // 5枚以上にはできない
 const s=mk({seats:[[0,3,1]],h0:[0,0]});assert(!has(s,m=>m.s===0&&m.k===2));assert(has(s,m=>m.s===0&&m.k===1))}
{ // 対消滅は同じ枚数・相手の石だけ。光で足せる
 const s=mk({seats:[[0,2,1],[0,1,0]],h0:[1,4]});assert(has(s,m=>m.ty==='ann'&&m.s===0&&m.k===1&&m.l===1));assert(!has(s,m=>m.ty==='ann'&&m.s===1));S.step(s,S.moves(s,true).find(m=>m.ty==='ann'));assert(s[S.N]===0&&s[S.O]===-1)}
{ // 闇：反転だけ／反転して奪う。持ち主は変わらない
 const s=mk({seats:[[3,1,1]],h0:[5,2]});assert(has(s,m=>m.ty==='put'&&m.s===0&&m.d===1&&m.e===2&&m.k===1));const q=s.slice();S.step(q,S.moves(q).find(m=>m.ty==='dark'));assert(q[S.E]===2&&q[S.O]===1&&q[S.N]===1)}
{ // 無垢：相手は触れない。次の自分の番で外れる
 const s=mk({seats:[[0,3,0]],h0:[6],h1:[0,4,5,1],deck:[2,2,2,2]});S.step(s,S.moves(s).find(m=>m.ty==='pure'),S.rndDraw);assert(s[S.SH]===1);assert(!has(s,m=>m.s===0));S.step(s,S.moves(s)[0],S.rndDraw);assert(s[S.SH]===0)}
{ // 光だけでは新しい石を置けない／出せる札がなければ見送り
 const s=mk({h0:[4]});const m=S.moves(s);assert(m.length===1&&m[0].ty==='pass')}
{ // 山札が尽きて二人とも出せなければ終わり。石の枚数で決まる
 const s=mk({seats:[[0,2,0],[2,1,1],[0,1,0]],h0:[],h1:[]});S.step(s,S.moves(s)[0]);assert(!S.over(s));S.step(s,S.moves(s)[0]);assert(S.over(s)&&S.score(s)===1)}
console.log('きまり：すべて合格');
const play=(a,b)=>{const s=S.empty();S.DECK.forEach((n,i)=>s[S.D+i]=n);for(const p of[0,1])for(let i=0;i<S.HAND;i++){const c=S.rndDraw(s,S.sum(s,S.D));s[S.D+c]--;s[S.H+7*p+c]++}let t=0;while(!S.over(s)){const m=S.think(s,s[S.T]?b:a);S.step(s,m,S.rndDraw);t++;assert(t<200);let all=0;for(let i=0;i<7;i++){assert(s[S.H+i]>=0&&s[S.H+7+i]>=0&&s[S.D+i]>=0)}}return[S.score(s),t]};
const n=+process.argv[2]||120;const name=['やさしい','ふつう','つよい'];
for(const[a,b]of[[1,0],[2,0],[2,1]]){let w=0,t=0;const t0=Date.now();for(let i=0;i<n;i++){const[r,x]=i&1?play(a,b):play(b,a);w+=i&1?r:1-r;t+=x}console.log(`${name[a]} 対 ${name[b]}：${(100*w/n).toFixed(0)}%  平均${(t/n).toFixed(1)}手番  1手番${((Date.now()-t0)/t).toFixed(1)}ms`)}
