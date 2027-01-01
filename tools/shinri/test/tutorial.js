// チュートリアルを、縁の光る札だけを押して最後まで進める。途中の対局の保存が消えないこと、出せない座に理由が出ることも確かめる。
// node tools/shinri/test/tutorial.js [幅 高さ 撮る先]
const {chromium}=require('playwright'),path=require('path');const W=+process.argv[2]||390,H=+process.argv[3]||780,shot=process.argv[4];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});let err=0;const ng=(...a)=>{err++;console.log('NG',...a)};p.on('pageerror',e=>ng(e.stack.slice(0,500)));await p.addInitScript(()=>{window.__fast=8});
const url='file://'+path.resolve(__dirname,'../../../shinri/index.html');await p.goto(url);
if(!await p.evaluate(()=>document.getElementById('bTut').classList.contains('go')))ng('初めての人にチュートリアルを勧めていない');
const ready=()=>p.waitForFunction(()=>!__sz.busy||!document.getElementById('act').hidden,null,{timeout:20000});
const tap=async(k,sel='')=>{const r=await p.evaluate(([k,sel])=>{for(const c of __sz.G.hand[0]){if(c.k!==k&&k>=0||__sz.sel.has(c)||sel&&!c.el.matches(sel))continue;const r=c.el.getBoundingClientRect();for(let x=r.left+6;x<r.right;x+=6){const y=r.top+34;if([0,9].every(d=>document.elementFromPoint(x+d,y)?.closest('.card')===c.el))return[x+4,y]}}return null},[k,sel]);if(!r)return false;await p.mouse.click(...r);await p.waitForTimeout(70);return true};
const pic=async n=>{if(shot){await p.waitForTimeout(450);await p.screenshot({path:shot+n+'.png'})}};
// はみ出し・重なり：言葉が手札や座の下の札に隠れていないか
const fit=async n=>{const e=await p.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),m=r('#msg'),a=document.getElementById('act'),e=[];const top=Math.min(...__sz.G.hand[0].map(c=>c.el.getBoundingClientRect().top)),span=r('#msg span');if(!__sz.busy&&span.bottom>top+6)e.push('言葉が手札に重なる '+(span.bottom-top|0));const bar=r('#ttl'),bs=r('#bSnd');if(bar.height>40||bs.height>50||bar.right>bs.left||r('#bQuit').right>innerWidth)e.push('上の見出しが折り返す');if(!a.hidden&&a.getBoundingClientRect().bottom>innerHeight)e.push('ボタンが画面の外');for(const l of document.querySelectorAll('.lab')){if(l.getBoundingClientRect().bottom>m.top+2)e.push('座の札と言葉が重なる');const q=l.firstChild.getBoundingClientRect();if(q.left<0||q.right>innerWidth)e.push('座の下の札がはみ出す')}return e});if(e.length)ng(n,e)};
// 途中の対局を一つ残しておく
await p.click('#bNew');await ready();const game=await p.evaluate(()=>JSON.stringify(__sz.store.game));await p.click('#bQuit');
await p.click('#bTut');let n=0;for(;;){await ready();await p.waitForTimeout(80);const st=await p.evaluate(()=>({i:__sz.tut,act:document.getElementById('act').hidden?'':document.getElementById('act').textContent,free:!!__sz.G.goal?.free}));await p.waitForTimeout(120);await fit('れんしゅう'+(st.i+1)+(st.act?'の終わり':''));await pic(`${st.i+1}${st.act?'z':'a'}${n++}`);
 if(st.act){await p.click('#act');if(st.act!=='次へ')break;continue}
 if(st.free){await tap(0);await tap(4);await p.locator('.seat.can button').first().click();await p.waitForTimeout(100);if(!(await p.textContent('#msg')).includes('勝てる手'))ng('別の手を選んだときの言葉が出ない');await tap(1);await tap(4)}
 else if(st.i===4){await tap(2);await tap(2);const t=await p.textContent('#table');if(!t.includes('自分の石は消せません')||!t.includes('闇1枚を加えると出せます'))ng('闇の回で理由が出ない',t);await pic('5why');await tap(5)}
 else for(let j=0;j<4&&await tap(-1,'.want');j++);
 const c=p.locator('.seat.can button').first();if(!await c.count()){ng('座が光らない',st);break}await c.click()}
const after=await p.evaluate(()=>({g:JSON.stringify(__sz.store.game),t:!document.getElementById('title').hidden,tut:__sz.store.tut}));if(after.g!==game)ng('途中の対局が変わった');if(!after.t||!after.tut)ng('終わりの行き先',after);
console.log('チュートリアル',W+'×'+H,err?'不合格 '+err:'合格');await b.close();process.exit(err?1:0)})().catch(e=>{console.log(e.message.slice(0,400));process.exit(1)});
