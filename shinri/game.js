// 真理の座：盤・操作・演出
{
const $=i=>document.getElementById(i),{E,N,O,SH,DN,H,D,W,T}=SZ;
const KN=['火','水','風','土','光','闇','無垢'],SEAT=['左','中央','右'],LV=[['やさしい','素直に育ててくる'],['ふつう','奪われる危険を考える'],['つよい','先の展開まで読む']];
const RGB=['255,122,60','90,165,255','80,225,175','232,200,150','255,232,160','170,130,255','225,230,245'];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FAST=window.__fast||1;
const store=(()=>{let d={lv:1,snd:true,rec:{},seen:{}};try{d=Object.assign(d,JSON.parse(localStorage.getItem('shinri.v1')||'{}'))}catch{}return d})();
const keep=()=>{try{localStorage.setItem('shinri.v1',JSON.stringify(store))}catch{}};
let G=null,tutN=-1,M={},sel=new Set(),busy=true,tk=0,legal=[],drag=null;
const gone={};const wait=ms=>{const k=tk;return new Promise((r,j)=>setTimeout(()=>k===tk?r():j(gone),(RM?ms*.6:ms)/FAST))};
const run=f=>f().catch(e=>{if(e!==gone)throw e});
// ---- 札 ----
const table=$('table');
function card(k){const el=document.createElement('button');el.type='button';el.className='card';el.tabIndex=-1;el.innerHTML=`<span class="in"><img src="c${k}.jpg" alt="" draggable="false"><img class="b" src="c8.jpg" alt="" draggable="false"></span>`;table.append(el);return{k,el,by:0,side:false,shown:false}}
function place(c,x,y,r,z,o=1,s=1){const e=c.el.style;e.zIndex=z;e.opacity=o;e.transform=`translate(${x-M.cw/2}px,${y-M.ch/2}px) rotate(${r}deg) scale(${s})`}
function measure(){const w=innerWidth,pr=document.createElement('div');pr.style.cssText='position:fixed;top:var(--st);bottom:var(--sb)';document.body.append(pr);const R=pr.getBoundingClientRect();pr.remove();
 const top=R.top+52,bot=R.bottom,h=bot-top,ah=Math.min(70,Math.max(38,h*.09)),mh=tutN<0?74:112,lab=48;
 // 盤＝座の帯1＋石4＋闇1 ぶんの高さに収める。手札は下から .8 だけ見える
 const k=.168,fit=(h-ah-mh-lab-38)/(1+k*4.4+.80),cw=Math.min(fit*63/88,(Math.min(w,1100)-30)/3*.9,190),ch=cw*88/63;
 const gap=Math.min((Math.min(w,1100)-10)/3,cw*1.62),pileH=ch*(1+k*4.4);const spare=Math.max(0,h-ah-mh-lab-38-pileH-ch*.8);
 M={w,top,bot,ah,cw,ch,st:ch*k,gap,cx:w/2,y0:top+ah+28+spare*.35,pileH,lab:0,msg:0};M.lab=M.y0+pileH+4;M.msg=M.lab+lab+spare*.3;M.handY=bot-ch*.8+ch/2;
 document.documentElement.style.setProperty('--cw',cw+'px');document.documentElement.style.setProperty('--ch',ch+'px')}
const X=i=>M.cx+(i-1)*M.gap;
function layout(){if(!G)return;const s=G.s;
 for(let i=0;i<3;i++){const P=G.pile[i],st=Math.min(M.st,M.st*4.6/Math.max(1,P.length));const won=s[DN+i]&&G.show[i];
  place(G.seat[i],X(i),M.y0+M.ch/2,0,2);G.seat[i].el.className='card up'+(won?(s[O+i]?' lost':' won'):'');
  P.forEach((c,j)=>{place(c,X(i),M.y0+M.ch/2+st*(j+1)-(c.side?(M.ch-M.cw)/2:0),c.side?90:c.by?180:0,10+j);c.el.className='card up'+(won&&j===P.length-1?(s[O+i]?' lost':' won'):'')})}
 const s2=M.ah/M.ch,dx=Math.min(M.cx*2-M.cw*s2*.7-4,M.cx+M.gap*1.5),dy=M.top+M.ah/2;
 G.deck.forEach((c,j)=>{place(c,dx-Math.min(j,24)*.18,dy-Math.min(j,24)*.18,0,1+j,1,s2);c.el.className='card'});
 G.off.forEach(c=>{place(c,Math.max(M.cw*s2*.7+4,M.cx-M.gap*1.5),dy,0,1,0,s2);c.el.className='card up'});
 const A=G.hand[1],ap=Math.min(M.cw*s2*.72,(M.w*.62-M.cw*s2)/Math.max(1,A.length-1));A.forEach((c,j)=>{const up=c.shown,z=up?1:s2;place(c,M.cx+(j-(A.length-1)/2)*(up?Math.min(M.cw*.8,(M.w-20-M.cw)/Math.max(1,A.length-1)):ap),up?M.top+M.ch*.42:dy,180,up?260+j:40+j,1,z);c.el.className='card'+(up?' up':'')});
 const B=G.hand[0],n=B.length,sp=Math.min(M.cw*.9,(Math.min(M.w,1000)-20-M.cw)/Math.max(1,n-1)),ok=usable();
 B.forEach((c,j)=>{const on=sel.has(c);if(drag&&drag.moved&&drag.group.includes(c))return;place(c,M.cx+(j-(n-1)/2)*sp,M.handY+(G.rest?M.ch*.42:0)-(on?M.ch*.15:0)+Math.abs(j-(n-1)/2)*2,(j-(n-1)/2)*Math.min(2.2,11/n),60+j);
  c.el.className='card up mine'+(on?' sel':'')+(!busy&&!ok.has(c.k)&&!on?(sel.size?' soft':' no'):'')+(G.goal&&!G.goal.free&&!busy&&!on&&ok.has(c.k)?' want':'');c.el.tabIndex=busy?-1:0;c.el.setAttribute('aria-label',KN[c.k]+'の札'+(on?'（選択中）':''));c.el.setAttribute('aria-pressed',on)});
 labels()}
const lab=[0,1,2].map(()=>{const d=document.createElement('div');d.className='lab';table.append(d);return d}),seatEl=[0,1,2].map(i=>{const d=document.createElement('div');d.className='seat';d.onclick=e=>{if(e.target===d)tapSeat(i)};table.append(d);return d});
const cntD=document.createElement('div'),cntA=document.createElement('div');cntD.className=cntA.className='cnt';table.append(cntD,cntA);
function labels(){const s=G.s;for(let i=0;i<3;i++){const d=lab[i],n=G.pile[i].filter(c=>!c.side).length,own=G.own[i],q=seatEl[i];
  d.style.cssText=`left:${X(i)-M.gap/2}px;width:${M.gap}px;top:${M.lab}px`;
  let a='空の座',b='';if(G.hit===i)a='対消滅';else if(s[DN+i]&&G.show[i]){a=own?'相手の座':'あなたの座';b='真理'}else if(n){a=(own?'相手':'あなた')+'の'+KN[G.el[i]]+' '+n+'枚';b=G.pile[i].some(c=>c.k===6)?'無垢が守っている':`あと${4-n}枚で真理`}
  d.innerHTML=`<b>${a}</b>${b}`;d.className='lab'+(n&&G.hit!==i?own?' foe':' me':'');
  q.style.cssText=`left:${X(i)-M.cw/2-7}px;width:${M.cw+14}px;top:${M.y0-7}px;height:${M.pileH+14}px`}
 const s2=M.ah/M.ch,dx=Math.min(M.cx*2-M.cw*s2*.7-4,M.cx+M.gap*1.5);cntD.textContent='山札 '+G.deck.length;cntD.style.left=Math.min(dx,M.w-34)+'px';cntD.style.top=cntA.style.top=(M.top+M.ah-1)+'px';cntA.textContent=`相手 ${G.hand[1].length}枚`;cntA.style.left=M.cx+'px';cntA.hidden=G.hand[1].some(c=>c.shown);
 $('msg').style.top=M.msg+'px';posAct()}
const posAct=()=>{$('act').style.top=M.msg+Math.max(62,$('msg').offsetHeight+10)+'px'};
function btn(t,f){const a=$('act');a.textContent=t;a.hidden=false;a.onclick=()=>{a.hidden=true;AU.wake();f()};posAct()}
const say=(a,b='')=>{$('msg').firstChild.textContent=a;$('msg').lastChild.textContent=b};
function word(i,t,big){const d=document.createElement('div');d.className='word'+(big?' big':'');d.textContent=t;d.style.left=(big?M.cx:X(i))+'px';d.style.top=(big?M.y0+M.pileH*.45:M.y0+M.ch*.72)+'px';table.append(d);setTimeout(()=>d.remove(),big?2000:1200)}
// ---- 選ぶ ----
const cost=m=>{const c=[0,0,0,0,0,0,0];if(m.k)c[m.e]+=m.k;c[4]+=m.l;c[5]+=m.d;if(m.ty==='pure')c[6]=1;return c};
const count=()=>{const c=[0,0,0,0,0,0,0];for(const x of sel)c[x.k]++;return c};
const fits=(a,b)=>a.every((n,i)=>n<=b[i]);
function usable(){const c=count(),ok=new Set();if(busy)return ok;for(const m of legal){const k=cost(m);if(fits(c,k))for(let i=0;i<7;i++)if(k[i]>c[i])ok.add(i)}return ok}
const exact=()=>{const c=count();return sel.size?legal.filter(m=>m.ty!=='pass'&&cost(m).every((n,i)=>n===c[i])):[]};
function act(m){const s=G.s,i=m.s,n=s[N+i],t=n+m.k+m.l,his=n&&s[O+i]===1,f=m.d?'反転し、':'';
 if(m.ty==='ann')return f+'対消滅';if(m.ty==='dark')return KN[s[E+i]^1]+'に反転';if(m.ty==='pure')return'守る';
 if(t>=4)return f+(his?'奪って真理':'真理にする');return f+(!n?`石を置く ${t}枚`:his?`奪う ${t}枚に`:`育てる ${t}枚に`)}
function tags(){const ex=busy?[]:exact();for(let i=0;i<3;i++){const q=seatEl[i],ms=ex.filter(m=>m.s===i);q.className='seat'+(ms.length?' can':'')+(busy?'':' on');q.textContent='';if(!ms.length&&!busy&&sel.size){const[t,near]=why(i);if(near){const e=document.createElement('em');e.textContent=t;q.append(e)}}for(const m of ms){const b=document.createElement('button');b.type='button';b.textContent=act(m);b.onclick=()=>commit(m);q.append(b)}}}
// 選んだ札がその座に出せない理由。[文, その石に関わる札か]。関わるときは座の上にも出す
function why(i){const s=G.s,c=count(),n=s[N+i],es=[0,1,2,3].filter(k=>c[k]),t=c[0]+c[1]+c[2]+c[3]+c[4],own=s[O+i]===0;
 if(s[DN+i])return['もう決まった座です',false];if(!n)return[c[5]||c[6]?'石のない座には使えません':es.length?'新しい石は、同じ元素だけで作ります':'光だけでは、石を始められません',false];
 const e=s[E+i]^(c[5]?1:0),rel=c[5]||c[6]||!es.length||es.some(k=>k>>1===e>>1);if(!own&&s[SH+i])return['無垢が守っています',rel];if(c[6])return own?['もう守られています',true]:['守れるのは自分の石だけです',false];
 if(es.length===1&&es[0]===(e^1))return own?['自分の石は消せません',true]:[`消すには${n}枚ちょうど`,true];if(es.length&&es[0]!==e)return[`${KN[e]}か${KN[e^1]}の札だけが使えます`,false];return n+t>4?[`重ねられるのは、あと${4-n}枚`,true]:['',false]}
const nope=i=>say('その座には出せません',why(i)[0]||'光っている座を選んでください');
const list=c=>c.map((n,i)=>n>0?KN[i]+n+'枚':'').filter(Boolean).join('と');
// いま選んでいる札に、あと何を足せば出せるか
function more(){const c=count();let b=null,bn=99;for(const m of legal){const k=cost(m);if(!fits(c,k))continue;const d=k.map((n,i)=>n-c[i]),t=d.reduce((a,x)=>a+x);if(t&&t<bn){bn=t;b=d}}return b?list(b)+'を加えると出せます':''}
const INFO={4:'光：どの元素の代わりにもなる',5:'闇：石を反対の元素に変える。続けて出す札も選べる',6:'無垢：次の自分の番まで、石を守る'};
function refresh(){layout();tags();if(busy)return;const c=count(),ex=exact();if(!sel.size){G.goal?say(G.goal.a,G.goal.b):say(G.last||'あなたの番です',G.tip);return}
 const sp=[5,6,4].find(k=>c[k]);say(list(c),ex.length?(sp&&sel.size===1?INFO[sp]:'光っている座を押すか、札を運んで出す'):more())}
function toggle(c){if(busy)return;AU.pick();if(sel.has(c))sel.delete(c);else{sel.add(c);const k=count();if(!legal.some(m=>fits(k,cost(m)))){sel.clear();sel.add(c);if(!legal.some(m=>fits(count(),cost(m)))){sel.clear();refresh();G.goal?say(G.goal.a,'縁が光っている札を選びましょう'):say(KN[c.k]+'は、いま出せません',c.k===6?'無垢は自分の石を守る札です':'明るい札から選んでください');return}}}refresh()}
function tapSeat(i){if(busy)return;const ms=exact().filter(m=>m.s===i);if(!ms.length){sel.size?nope(i):G.goal||say('先に手札を選んでください',G.tip);return}if(ms.length===1)commit(ms[0]);else if(ms.length>1)say('どちらにしますか','座の上のボタンで選んでください')}
function commit(m){if(busy)return;if(G.goal&&!G.goal.ok(m)){sel.clear();refresh();say(...G.goal.no);return}const need=cost(m),cs=[];for(const c of[...sel])if(need[c.k]>0){need[c.k]--;cs.push(c)}sel.clear();busy=true;run(async()=>{await turn(0,m,cs);if(G&&G.done){const d=G.done;G.done=null;d()}})}
// 指で運ぶ
const seatAt=(x,y)=>{for(let i=0;i<3;i++)if(Math.abs(x-X(i))<M.gap/2&&y>M.y0-M.ah&&y<M.lab+30)return i;return -1};
table.addEventListener('pointerdown',e=>{const el=e.target.closest('.mine');if(!el||busy||drag)return;const c=G.hand[0].find(c=>c.el===el);if(!c)return;AU.wake();drag={c,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,group:[]};try{el.setPointerCapture(e.pointerId)}catch{}});
table.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved){if(Math.hypot(dx,dy)<9)return;if(!sel.has(drag.c))toggle(drag.c);if(!sel.has(drag.c)){drag=null;return}drag.moved=true;drag.group=[drag.c,...[...sel].filter(c=>c!==drag.c)];refresh()}
 drag.group.forEach((c,j)=>{c.el.classList.add('hold');place(c,e.clientX+j*M.cw*.16,e.clientY-M.ch*.18+j*M.st*.4,j*3,350-j)});const i=seatAt(e.clientX,e.clientY);seatEl.forEach((q,j)=>q.classList.toggle('hot',j===i&&q.classList.contains('can')))});
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;seatEl.forEach(q=>q.classList.remove('hot'));d.group.forEach(c=>c.el.classList.remove('hold'));if(!d.moved){if(e.type==='pointerup')toggle(d.c);return}const i=e.type==='pointerup'?seatAt(e.clientX,e.clientY):-1;refresh();if(i>=0){const ms=exact().filter(m=>m.s===i);if(ms.length)tapSeat(i);else nope(i)}};
table.addEventListener('pointerup',drop);table.addEventListener('pointercancel',drop);
table.addEventListener('click',e=>{if(e.detail===0){const c=G&&G.hand[0].find(c=>c.el===e.target);if(c)toggle(c)}});
// ---- 一手 ----
const part=(m)=>[m.k?KN[m.e]+m.k+'枚':'',m.l?'光'+m.l+'枚':''].filter(Boolean).join('と');
function tell(p,m,b){const w=p?'相手':'あなた',q=SEAT[m.s]+'の座',d=m.d?'闇で反転し、':'';
 if(m.ty==='pass')return`${w}は出せる札がなく、手札を見せて引きました`;if(m.ty==='dark')return`${w}は${q}の石を、${KN[b.e^1]}に反転しました`;if(m.ty==='pure')return`${w}は${q}の石を、無垢で守りました`;
 if(m.ty==='ann')return`${w}は${d}${part(m)}をぶつけ、${q}の石を消しました`;const t=b.n+m.k+m.l,his=b.n&&b.o!==p;if(t>=4)return`${w}は${d}${part(m)}を重ね、${q}を取りました`;return!b.n?`${w}は${q}に、${part(m)}を置きました`:his?`${w}は${d}${part(m)}を重ね、${q}の石を奪いました`:`${w}は${d}${part(m)}を重ね、${q}の石を育てました`}
async function turn(p,m,cs){const s=G.s,i=m.s,P=G.pile[i],b={n:s[N+i],o:s[O+i],e:s[E+i]};G.turns++;tags();
 const take=c=>{const a=G.hand[p];a.splice(a.indexOf(c),1)},dark=cs.find(c=>c.k===5),rest=cs.filter(c=>c!==dark&&c.k!==6).sort((x,y)=>x.k-y.k),x=X(i),y=()=>M.y0+M.ch*.55+M.st*Math.min(4.6,P.length);
 if(m.ty!=='pass')say(tell(p,m,b));
 if(dark){take(dark);dark.side=true;dark.by=p;P.push(dark);G.el[i]^=1;AU.dark();layout();await wait(330);word(i,'反転');fx.wave(x,y(),5,1.1);fx.ring(x,y(),5);await wait(620)}
 if(m.ty==='put'){let n=b.n;for(const c of rest){take(c);c.by=p;P.push(c);G.el[i]=m.e;G.own[i]=p;n++;AU.lay();layout();await wait(230);AU.put(m.e,n,c.k===4);fx.wave(x,M.y0+M.ch*.1+M.st*P.length,c.k,1);fx.spark(x,y(),c.k,10+n*6);await wait(rest.length>1?190:90)}
  if(n<4){if(b.n&&b.o!==p){word(i,'奪取');AU.steal();fx.ring(x,y(),m.e);G.stat.steal[p]++}else if(b.n)word(i,'合成');await wait(380)}else if(b.n&&b.o!==p)G.stat.steal[p]++}
 else if(m.ty==='ann'){G.hit=i;for(const c of rest){take(c);c.by=p;P.push(c);layout();AU.lay();await wait(170)}G.stat.ann[p]++;AU.ann();fx.cancel(x,y(),b.e^(m.d),RM);await wait(430);word(i,'対消滅');G.off.push(...P.splice(0));G.own[i]=-1;G.hit=-1;layout();await wait(620)}
 else if(m.ty==='pure'){const c=cs[0];take(c);c.side=true;c.by=p;P.push(c);layout();AU.pure();word(i,'守護');fx.ring(x,y(),6);await wait(700)}
 else{G.hand[p].forEach(c=>c.shown=p===1);if(!p){G.known=Array.from(s.slice(H,H+7))}say(tell(p,m,b),p?'相手の手札が見えています':'');layout();await wait(p?900:500)}
 if(!p)for(const c of cs)if(G.known[c.k])G.known[c.k]--;
 const drew=SZ.step(s,m,()=>G.deck.length?G.deck[G.deck.length-1].k:-1);
 if(m.ty==='put'&&s[DN+i]){G.show[i]=true;const pu=P.findIndex(c=>c.k===6);if(pu>=0)G.off.push(...P.splice(pu,1));layout();AU.truth(m.e,!p);fx.truth(x,M.y0+M.ch*.5+M.st*2,m.e);word(i,'真理',true);await wait(1500)}
 for(let j=0;j<3;j++)if(!s[SH+j]){const k=G.pile[j].findIndex(c=>c.k===6);if(k>=0)G.off.push(...G.pile[j].splice(k,1))}
 if(drew>=0){const c=G.deck.pop();G.hand[p].push(c);if(!p)G.hand[0].sort((a,b)=>a.k-b.k);AU.lay()}
 layout();G.last=tell(p,m,b);await wait(260);
 if(G.tut){AU.turn();return}if(SZ.over(s))return finish();save();AU.turn();return s[T]?foe():mine()}
// 初めての場面でだけ出す、短い手がかり
function tip(){const s=G.s,S=store.seen,L=legal,his=m=>s[N+m.s]&&s[O+m.s]===1,t=m=>s[N+m.s]+m.k+m.l>=4&&m.ty==='put';const T=[['first',()=>G.turns<2,'手札を押して選び、光った座を押してください'],['truth',()=>L.some(t),'いま真理にできる座があります。何枚か選ぶと、まとめて重ねられます'],['steal',()=>L.some(m=>m.ty==='put'&&his(m)&&!m.d&&!m.l),'相手の石も、同じ元素の札を重ねれば奪えます'],['ann',()=>L.some(m=>m.ty==='ann'&&!m.d&&!m.l),'反対の元素を同じ枚数ぶつけると、相手の石を消せます'],['danger',()=>[0,1,2].some(i=>!s[DN+i]&&s[O+i]===0&&s[N+i]>=2),'2枚以上に育った石は、相手に奪われて真理にされるかもしれません']];
 const f=T.find(([k,c])=>!S[k]&&c());if(f){S[f[0]]=1;keep();return f[2]}return'あなたの番です'}
async function mine(){const s=G.s;legal=SZ.moves(s,true);G.hand[1].forEach(c=>c.shown&&(c.shown=G.keepShown));if(legal[0].ty==='pass'){layout();say('出せる札がありません',G.deck.length?'手札を相手に見せて、1枚引きます':'山札も尽きました');btn(G.deck.length?'手札を見せて引く':'相手の番へ',()=>run(()=>turn(0,legal[0],[])));return}
 busy=false;G.tip=tip();refresh()}
async function foe(){busy=true;layout();say(G.last,'相手が考えています');await wait(950);const s=G.s,m=SZ.think(s,G.lv,G.known),need=cost(m),cs=[];for(const c of G.hand[1])if(need[c.k]>0){need[c.k]--;cs.push(c)}G.keepShown=m.ty==='pass';await turn(1,m,cs)}
// ---- 始まりと終わり ----
function clear(){tk++;fx.clear();if(G){for(const z of[G.deck,G.off,...G.hand,...G.pile,G.seat])for(const c of z)c.el.remove()}G=null;tutN=-1;$('ttl').textContent='真理の座';$('bHelp').hidden=false;sel.clear();busy=true;drag=null;$('act').hidden=true;document.querySelectorAll('.word').forEach(e=>e.remove());tags2()}
const tags2=()=>seatEl.forEach(q=>{q.className='seat';q.textContent=''});
const base=()=>({pile:[[],[],[]],hand:[[],[]],off:[],deck:[],seat:[0,1,2].map(()=>card(7)),el:[-1,-1,-1],own:[-1,-1,-1],show:[false,false,false],stat:{steal:[0,0],ann:[0,0]},known:[0,0,0,0,0,0,0],turns:0,last:'',tip:''});
function begin(){clear();store.game=null;keep();measure();const ks=[];SZ.DECK.forEach((n,k)=>{for(let i=0;i<n;i++)ks.push(k)});for(let i=ks.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ks[i],ks[j]]=[ks[j],ks[i]]}
 G=Object.assign(base(),{lv:store.lv,s:SZ.empty()});G.deck=ks.map(card);for(const k of ks)G.s[D+k]++;const first=window.__first??(Math.random()*2|0);G.s[T]=first;AU.wake();AU.set(store.snd);AU.start();layout();say('札を配ります');
 run(async()=>{await wait(350);for(let j=0;j<SZ.HAND;j++)for(const p of[0,1]){const c=G.deck.pop();G.hand[p].push(c);G.s[D+c.k]--;G.s[H+7*p+c.k]++;AU.lay();layout();await wait(95)}G.hand[0].sort((a,b)=>a.k-b.k);layout();G.last=first?'相手が先手です':'あなたが先手です';say(G.last);await wait(700);save();return first?foe():mine()})}
// ---- チュートリアル：決まった局面を一つずつ、実際に札を動かして覚える ----
// p=座ごとの札 [種類,重ねた人,横向き]、h=手札、d=山札（後ろから引く）、q=進み方（foe=相手が指す／ok=自分が指す手）、z=終わりの言葉
const LES=[
 {p:[[],[],[]],h:[[0,0,3],[1,2]],d:[3,1,2],q:[{a:'火の札を2枚選び、光った座を押しましょう',b:'押した札は浮き上がります。座まで運んでも置けます',ok:m=>m.ty==='put'&&m.e===0&&m.k===2}],z:['火の石ができました','出っぱりのしるしが手前を向いていれば、あなたの石です。手番の終わりに1枚引きます']},
 {p:[[],[[1,0]],[]],h:[[1,0,3],[1,2]],d:[2,0,3],first:1,q:[{foe:{s:1,ty:'put',e:1,k:1,l:0,d:0},a:'相手の番です',b:'あなたの水の石に、相手が水を重ねます'},{a:'水を重ねて、奪い返しましょう',b:'同じ元素なら、相手の石にも重ねられます',ok:m=>m.ty==='put'&&m.s===1&&m.e===1}],z:['石を奪い返しました','重ねた人が、石の持ち主になります。いちばん上の札の向きで見分けます']},
 {p:[[[2,0],[2,0]],[],[]],h:[[2,3,4],[0,1]],d:[3,1,0],q:[{a:'風と光を選んで、4枚目まで重ねましょう',b:'光は、どの元素の代わりにもなります',ok:m=>m.ty==='put'&&m.s===0&&m.e===2&&m.k===1&&m.l===1}],z:['真理になりました','4枚目を重ねた人が、その座を取ります。先に二つ取れば勝ちです']},
 {p:[[],[[0,1],[0,1]],[]],h:[[1,1,2],[3,2]],d:[3,2,0],q:[{a:'水を2枚選んで、相手の火を消しましょう',b:'火と水、風と土が反対です。石と同じ枚数をぶつけます',ok:m=>m.ty==='ann'&&m.k===2}],z:['石が消えました','消せるのは、相手の石だけです。自分の石は消せません']},
 {p:[[],[[3,0],[3,0]],[]],h:[[2,2,5],[0,1]],d:[0,1,3],q:[{a:'闇と風2枚で、真理にしましょう',b:'闇は、石を反対の元素に変えます。土の石が、風の石になります',ok:m=>m.ty==='put'&&m.s===1&&m.d&&m.k===2}],z:['土が風になり、真理に届きました','闇は枚数に数えません。相手の石を反転させて、奪うこともできます']},
 {p:[[],[[0,0],[0,0],[0,0]],[]],h:[[1,3,6],[0,2]],d:[1,3,0],q:[{a:'無垢を選んで、自分の石を守りましょう',b:'あと1枚で真理です。でも、相手に火があれば奪われます',ok:m=>m.ty==='pure'},{foe:{s:0,ty:'put',e:2,k:1,l:0,d:0},a:'相手の番です',b:'火を持っていますが、守られた石には触れません'},{a:'引いた火を重ねて、真理にしましょう',b:'守りは、あなたの番が来ると外れます',ok:m=>m.ty==='put'&&m.s===1&&m.e===0}],z:['守りきって、真理にしました','無垢で守れるのは、次の自分の番までです']},
 {p:[[[1,0],[1,1]],[[0,0]],[[3,0],[3,1],[3,0],[3,0]]],h:[[0,1,2,4],[0,3]],d:[3,1,0],q:[{free:true,a:'最後は、ご自分で。一手で勝てます',b:'右の座は、もうあなたの座です。あと一つで勝ちです',ok:m=>m.ty==='put'&&m.s===0&&m.k===1&&m.l===1,no:['それも出せる手です。でも、勝てる手があります','左の水は相手の石ですが、あと2枚で真理です']}],z:['あなたの勝ちです','これで全部です。出せる札があれば必ず出しますが、どの手を選ぶかは自由です。出せないときは、手札を見せて引きます']}];
function lesson(n){clear();const L=LES[n],last=n===LES.length-1;tutN=n;$('bHelp').hidden=true;$('ttl').textContent=`チュートリアル ${n+1}／${LES.length}`;measure();G=Object.assign(base(),{lv:0,s:SZ.empty(),tut:true});const s=G.s;
 L.p.forEach((a,i)=>{if(!a.length)return;G.pile[i]=a.map(([k,by])=>Object.assign(card(k),{by}));const t=a[a.length-1];G.el[i]=s[E+i]=a[0][0];G.own[i]=s[O+i]=t[1];s[N+i]=a.length;if(a.length>3){s[DN+i]=1;s[W+t[1]]++;G.show[i]=true}});
 G.hand=L.h.map((h,q)=>h.map(k=>{s[H+7*q+k]++;return card(k)}));G.deck=L.d.map(k=>{s[D+k]++;return card(k)});s[T]=L.first||0;AU.wake();AU.set(store.snd);AU.start();layout();say('');
 run(async()=>{await wait(450);for(const q of L.q){if(q.foe){say(q.a,q.b);await wait(2100);const need=cost(q.foe),cs=G.hand[1].filter(c=>need[c.k]-->0);await turn(1,q.foe,cs);await wait(500);continue}
   const all=SZ.moves(s,true);legal=q.free?all:all.filter(q.ok);G.goal=q;busy=false;refresh();await new Promise(r=>G.done=r);G.goal=null}
  G.rest=true;layout();say(...L.z);if(last){store.tut=1;keep();AU.end(true)}btn(!last?'次へ':store.game?'タイトルへ':'対局をはじめる',()=>!last?lesson(n+1):store.game?home():begin())})}
const pack=c=>[c.k,c.by,+c.side];
function save(){store.game={s:Array.from(G.s),deck:G.deck.map(c=>c.k),hand:G.hand.map(h=>h.map(c=>c.k)),pile:G.pile.map(h=>h.map(pack)),off:G.off.length,el:G.el,own:G.own,show:G.show,stat:G.stat,known:Array.from(G.known),turns:G.turns,last:G.last,lv:G.lv};keep()}
function resume(){const g=store.game;if(!g)return;clear();measure();G=Object.assign(base(),{lv:g.lv,s:Int8Array.from(g.s),el:g.el,own:g.own,show:g.show,stat:g.stat,known:g.known,turns:g.turns,last:g.last});G.deck=g.deck.map(card);G.hand=g.hand.map(h=>h.map(card));G.pile=g.pile.map(h=>h.map(([k,by,sd])=>Object.assign(card(k),{by,side:!!sd})));AU.wake();AU.set(store.snd);AU.start();layout();run(async()=>{await wait(300);return G.s[T]?foe():mine()})}
async function finish(){busy=true;const r=SZ.score(G.s),s=G.s,st=G.stat;store.game=null;const R=store.rec[G.lv]=store.rec[G.lv]||[0,0,0];R[r===1?0:r===0?1:2]++;keep();await wait(300);G.hand[1].forEach(c=>c.shown=true);AU.end(r===1);
 $('eT').textContent=r===1?'あなたの勝ち':r===0?'相手の勝ち':'引き分け';$('eS').textContent=s[W]>=2||s[W+1]>=2?(r?'二つの座で、真理に届きました。':'相手が二つの座を取りました。'):`山札が尽きました。座は${s[W]}対${s[W+1]}です。`;
 $('eD').innerHTML=[['手番',G.turns],['奪った',st.steal[0]],['奪われた',st.steal[1]],['対消滅',st.ann[0]+st.ann[1]]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');layout();$('bSee').hidden=false;show('end')}
// ---- 画面 ----
function show(id){for(const x of['title','help','end'])$(x).hidden=x!==id}
function home(){clear();AU.stop();$('lv').innerHTML=LV.map(([a,b],i)=>`<button type="button" aria-pressed="${i===store.lv}" id="lv${i}"><b>${a}</b>${b}</button>`).join('');LV.forEach((_,i)=>$('lv'+i).onclick=()=>{store.lv=i;keep();home()});
 const g=store.game;$('bCont').hidden=!g;const fresh=!g&&!store.tut&&!Object.keys(store.rec).length;$('bNew').classList.toggle('go',!g&&!fresh);$('bTut').classList.toggle('go',fresh);const R=store.rec[store.lv];$('rec').textContent=R?`${LV[store.lv][0]}との戦績：${R[0]}勝${R[1]}敗${R[2]?R[2]+'分':''}`:'1局は3〜5分ほどです';show('title')}
const snd=()=>{$('bSnd').textContent=store.snd?'音あり':'音なし';$('bSnd').setAttribute('aria-pressed',store.snd)};
$('bSnd').onclick=()=>{store.snd=!store.snd;keep();AU.wake();AU.set(store.snd);snd()};
let back=null;const help=()=>{back=['title','end'].find(i=>!$(i).hidden)||'';$('bTut2').hidden=back!=='title';show('help')};$('bTut').onclick=$('bTut2').onclick=()=>{show('');lesson(0)};$('bHelp').onclick=$('bHelp2').onclick=help;$('bClose').onclick=()=>show(back);
$('bNew').onclick=$('bAgain').onclick=()=>{show('');begin()};$('bCont').onclick=()=>{show('');resume()};$('bQuit').onclick=$('bHome').onclick=home;
$('bSee').onclick=()=>{show('');G.hand[1].forEach(c=>c.shown=false);layout();say($('eT').textContent,'');btn('結果へ戻る',()=>show('end'))};
$('fan').innerHTML=[3,1,4,5,0,2].map((k,i)=>`<img src="c${k}.jpg" alt="" style="transform:translateX(-50%) rotate(${(i-2.5)*8}deg)">`).join('');
const mini=(id,a)=>$(id).innerHTML=a.map(([k,d],i)=>`<img src="c${k}.jpg" alt="" style="top:${i*15-(d===90?13:0)}px;transform:rotate(${d}deg)">`).join('');mini('h1',[[7,0],[0,180],[0,0]]);mini('h2',[[7,0],[1,180],[0,0]]);mini('h3',[[7,0],[2,0],[2,180],[2,180],[4,0]]);mini('h4',[[7,0],[3,0],[5,90]]);
// ---- 演出（動くものがあるあいだだけ描く） ----
const fx=(()=>{const cv=$('fx'),g=cv.getContext('2d');let a=[],on=false,last=0;const size=()=>{const r=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*r;cv.height=innerHeight*r;g.setTransform(r,0,0,r,0,0)};
 // 元素ごとの波形。札の帯と同じ
 const wv=(k,t)=>{const f=((t%1)+1)%1;return k===0?(f<.25?f*4:f<.75?2-f*4:f*4-4):k===3?(f<.5?1:-1):k===6?Math.sin(t*6.283)*.3:k===4?Math.sin(t*6.283)*.6+Math.sin(t*12.57)*.4:Math.sin(t*6.283)};
 const line=(x,y,w,amp,k,ph,al,lw,env)=>{if(al<=.01)return;g.globalAlpha=al;g.strokeStyle=`rgb(${RGB[k]})`;g.lineWidth=lw;g.beginPath();const n=90;for(let i=0;i<=n;i++){const u=i/n,e=env?env(u):1;let px=x-w/2+w*u,py=y-wv(k,u*5+ph)*amp*e;if(k===2){px-=Math.sin((u*5+ph)*6.283)*w*.035*e;py=y+Math.cos((u*5+ph)*6.283)*amp*e}i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()};
 const add=o=>{a.push(Object.assign({t:0},o));if(!on){on=true;last=performance.now();requestAnimationFrame(fr)}};
 function fr(n){if(!a.length){on=false;g.clearRect(0,0,innerWidth,innerHeight);return}requestAnimationFrame(fr);const dt=Math.min(.05,(n-last)/1000);last=n;g.clearRect(0,0,innerWidth,innerHeight);g.globalCompositeOperation='lighter';for(const o of a){o.t+=dt;const u=Math.min(1,o.t/o.d);if(u<1)o.f(u,o,dt)}a=a.filter(o=>o.t<o.d);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 const ring=(x,y,k,R=1.25,d=.7)=>add({d,f:u=>{const r=M.cw*(.3+R*(1-(1-u)**3));g.globalAlpha=(1-u)*.9;g.strokeStyle=`rgb(${RGB[k]})`;g.lineWidth=1+5*(1-u);g.beginPath();g.arc(x,y,r,0,6.283);g.stroke()}});
 const glow=(x,y,k,R,d,p=1)=>add({d,f:u=>{const r=Math.max(1,M.cw*R*(.5+.5*u)),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${RGB[k]},${p*(1-u)})`);q.addColorStop(1,`rgba(${RGB[k]},0)`);g.globalAlpha=1;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}});
 const spark=(x,y,k,n,v=1)=>{const P=[];for(let i=0;i<n;i++){const q=Math.random()*6.283,s=M.cw*(.5+Math.random()*2.2)*v;P.push([x+(Math.random()-.5)*M.cw*.8,y+(Math.random()-.5)*M.ch*.4,Math.cos(q)*s,Math.sin(q)*s-M.cw*.5,1+Math.random()*2.4,.5+Math.random()*.5])}add({d:1,f:(u,o,dt)=>{g.fillStyle=`rgb(${RGB[k]})`;for(const p of P){if(u>p[5])continue;p[0]+=p[2]*dt;p[1]+=p[3]*dt;p[2]*=.965;p[3]*=.965;g.globalAlpha=1-u/p[5];g.beginPath();g.arc(p[0],p[1],p[4],0,6.283);g.fill()}}})};
 return{size,ring,spark,clear(){a=[]},
  wave:(x,y,k,p)=>add({d:.9,f:u=>{const e=v=>Math.sin(v*Math.PI);line(x,y,M.cw*1.7,M.cw*.13*(1-u)*p,k,u*3,1-u,2.5,e);line(x,y,M.cw*1.7,M.cw*.2*(1-u)*p,k,u*3+.1,(1-u)*.4,1.2,e)}}),
  // 左右から来た反対の波が重なり、平らになって、光がはじける
  cancel(x,y,e){const w=M.cw*2.3;add({d:.46,f:u=>{const k=1-u*u*u,s=(1-u)*w*.55;line(x-s,y,w,M.cw*.2*k,e,u*4,.95,3,v=>Math.sin(v*Math.PI));line(x+s,y,w,-M.cw*.2*k,e^1,u*4,.95,3,v=>Math.sin(v*Math.PI))}});setTimeout(()=>{glow(x,y,6,2.1,.55,.95);ring(x,y,e,1.7);ring(x,y,e^1,2.1,.85);spark(x,y,e,22,1.5);spark(x,y,e^1,22,1.5)},430/FAST)},
  truth(x,y,e){add({d:1.7,f:u=>{const k=Math.sin(Math.min(1,u*1.15)*Math.PI),w=M.cw*(.35+.5*u),q=g.createLinearGradient(x-w,0,x+w,0);q.addColorStop(0,`rgba(${RGB[e]},0)`);q.addColorStop(.5,`rgba(${RGB[e]},${.55*k})`);q.addColorStop(1,`rgba(${RGB[e]},0)`);g.globalAlpha=1;g.fillStyle=q;g.fillRect(x-w,0,w*2,M.y0+M.pileH)}});for(let j=0;j<4;j++)add({d:1.6,f:u=>line(M.cx,M.y0+M.ch*.2+M.st*(j+1),Math.max(M.gap*3,M.cw*4),M.cw*.12*(1-u),e,u*(2+j*.5),(1-u)*.9,2,v=>Math.sin(v*Math.PI))});glow(x,y,4,2.6,1.1,.8);ring(x,y,e,2.4,1.1);ring(x,y,4,3.3,1.5);spark(x,y,e,40,1.9);spark(x,y,4,26,1.4)}}})();
function wall(){const c=$('wall'),w=c.width=Math.max(2,innerWidth>>1),h=c.height=Math.max(2,innerHeight>>1),g=c.getContext('2d');g.strokeStyle='#a9eed9';g.lineWidth=.7;for(const[sx,sy]of[[0,0],[1,1]])for(let r=14;r<w+h;r+=16){g.globalAlpha=.16*Math.max(0,1-r/(Math.hypot(w,h)*.75));if(g.globalAlpha<.005)break;g.beginPath();g.arc(sx*w,sy*h,r,0,6.283);g.stroke()}}
function resize(){measure();fx.size();wall();layout();tags()}
addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(!AU.c)return;document.hidden?AU.c.suspend():AU.c.resume()});setInterval(()=>AU.tick(),250);
window.__sz={get G(){return G},get tut(){return tutN},get busy(){return busy},get legal(){return legal},store,toggle,commit,exact,sel,M:()=>M};
measure();fx.size();wall();snd();home();
window.claude?.hot?.snapshot?.(()=>({play:!!G&&!!store.game}));window.claude?.hot?.ready?.(d=>{if(d&&d.play&&store.game){show('');resume()}});
}
