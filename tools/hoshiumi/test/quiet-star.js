// 誕生のあとの星が、拍で脈打たないこと（回るだけ）を、拍のあり・なしの絵を比べて確かめる。比べる相手に、遊んでいるあいだ（脈打つ）も見る。
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const err=[];p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{window.__hold=true});await p.goto('file://'+path.join(__dirname,'../../../hoshiumi.html'));await p.waitForTimeout(300);
const r=await p.evaluate(()=>{HOSHI.store.tut=1;HOSHI.newGame();const g=HOSHI.G;g.pow=[40,60,50,58];const pic=()=>{HOSHI.drawGL();return document.querySelector('#gl').toDataURL()};
 const pulse=()=>{const c=MU.c;MU.c={currentTime:9};MU.run=true;MU.beatAt=1;HOSHI.update(0);MU.c=c};
 const test=()=>{for(let i=0;i<300;i++)HOSHI.update(1/30);const a=pic();const same=pic()===a;pulse();return{くり返しても同じ:same,拍で変わる:pic()!==a}};
 const play=test();g.stones=[];g.foes=[];g.mode='won';HOSHI.scene='born';const born=test();const a=pic();for(let i=0;i<60;i++)HOSHI.update(1/30);return{遊び中:play,誕生のあと:born,回っている:pic()!==a}});
console.log(JSON.stringify(r),err.length?err:'no errors');await b.close();process.exit(r.遊び中.拍で変わる&&!r.誕生のあと.拍で変わる&&r.回っている&&!err.length?0:1)})()
