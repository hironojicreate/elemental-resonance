// 真理の座：音。元素調律の六つの調べの和音を、一手ごとに一つずつ進める。石の音はいまの和音から取る。
(function(){
const PROGS = [ // 1曲＝[始まり, 展開, サビ, 結び]、各4和音。和音は [ベース, 和音の音（6つ、MIDI番号）]
  { name: '星環', en: 'Astral Ring', sec: [ // 始まり：C△9 A♭△9 E△9 C△9／展開：Am9 F△9 Dm9 G7sus4／サビ：A♭△9 B♭6/9 C△9 E△7♯11／結び：A♭△9 E△9 C(add9) G7sus4
    [[36, [67, 71, 72, 74, 76, 79]], [44, [67, 68, 70, 72, 75, 79]], [40, [66, 68, 71, 75, 76, 78]], [36, [67, 71, 72, 74, 76, 79]]],
    [[45, [67, 69, 71, 72, 76, 79]], [41, [67, 69, 72, 76, 77, 79]], [38, [65, 69, 72, 74, 76, 77]], [43, [67, 69, 72, 74, 77, 79]]],
    [[44, [67, 68, 70, 72, 75, 79]], [46, [67, 70, 72, 74, 77, 79]], [36, [67, 71, 72, 74, 76, 79]], [40, [68, 70, 71, 75, 76, 80]]],
    [[44, [67, 68, 70, 72, 75, 79]], [40, [66, 68, 71, 75, 76, 78]], [36, [64, 67, 72, 74, 76, 79]], [43, [67, 69, 72, 74, 77, 79]]]] },
  { name: '天の王道', en: 'Celestial Path', sec: [ // 始まり：F△7♯11 G6sus Em11 Am9／展開：Dm9 Em7 F△9 G7sus4／サビ：F△9 G6/9 E7(♯9) Am9／結び：Dm9 G7sus4 C△9 C(add9)/E
    [[41, [65, 69, 71, 72, 76, 77]], [43, [67, 69, 72, 74, 76, 79]], [40, [67, 69, 71, 74, 76, 79]], [45, [67, 69, 71, 72, 76, 79]]],
    [[38, [65, 69, 72, 74, 76, 77]], [40, [64, 67, 71, 74, 76, 79]], [41, [67, 69, 72, 76, 77, 79]], [43, [67, 69, 72, 74, 77, 79]]],
    [[41, [67, 69, 72, 76, 77, 79]], [43, [67, 69, 71, 74, 76, 79]], [40, [67, 68, 71, 74, 76, 79]], [45, [67, 69, 71, 72, 76, 79]]],
    [[38, [65, 69, 72, 74, 76, 77]], [43, [67, 69, 72, 74, 77, 79]], [36, [67, 71, 72, 74, 76, 79]], [40, [64, 67, 72, 74, 76, 79]]]] },
  { name: '星雲の漂い', en: 'Nebula Drift', sec: [ // 始まり：D△7♯11 E(add9)/D C♯m7 Bm9／展開：G△9 A6sus F♯m11 Bm9／サビ：G△9 A6/9 Bm9 D△9／結び：Em9 G△7♯11 A7sus4 E(add9)/D
    [[38, [66, 68, 69, 73, 74, 78]], [38, [66, 68, 71, 76, 78, 80]], [37, [64, 68, 71, 73, 76, 80]], [47, [66, 69, 71, 73, 74, 78]]],
    [[43, [66, 67, 69, 71, 74, 78]], [45, [66, 69, 71, 74, 76, 78]], [42, [66, 69, 71, 73, 76, 78]], [47, [66, 69, 71, 73, 74, 78]]],
    [[43, [66, 67, 69, 71, 74, 78]], [45, [66, 69, 71, 73, 76, 78]], [47, [66, 69, 71, 73, 74, 78]], [38, [66, 69, 73, 74, 76, 78]]],
    [[40, [66, 67, 71, 74, 76, 78]], [43, [66, 67, 71, 73, 74, 78]], [45, [67, 69, 71, 74, 76, 79]], [38, [66, 68, 71, 76, 78, 80]]]] },
  { name: '古の聖堂', en: 'Ancient Sanctum', sec: [ // 始まり：Dm9 G(add9)/D B♭△9 C6sus／展開：Gm9 Am7 B♭△9 C7sus4／サビ：F△9 C6/9/E B♭△9 C7sus4／結び：Dm9 B♭△7♯11 Gm9 A7sus4
    [[38, [65, 69, 72, 74, 76, 77]], [38, [67, 69, 71, 74, 79, 81]], [46, [65, 69, 70, 72, 74, 77]], [36, [67, 69, 72, 74, 77, 79]]],
    [[43, [67, 69, 70, 74, 77, 79]], [45, [64, 67, 69, 72, 76, 79]], [46, [65, 69, 70, 72, 74, 77]], [36, [67, 70, 72, 74, 77, 79]]],
    [[41, [67, 69, 72, 76, 77, 79]], [40, [67, 69, 72, 74, 76, 79]], [46, [65, 69, 70, 72, 74, 77]], [36, [67, 70, 72, 74, 77, 79]]],
    [[38, [65, 69, 72, 74, 76, 77]], [46, [65, 69, 70, 74, 76, 77]], [43, [67, 69, 70, 74, 77, 79]], [45, [67, 69, 71, 74, 76, 79]]]] },
  { name: '鏡の宇宙', en: 'Mirror Cosmos', sec: [ // 始まり：Cm9 E♭m9 F♯m9 Am9／展開：A♭△7♯11 B△7♯11 D△7♯11 F△7♯11／サビ：A♭△9 B♭6sus Cm9 E♭△7♯11／結び：F♯m9 Am9 Cm9 G7sus4
    [[36, [67, 70, 72, 74, 75, 79]], [39, [66, 70, 73, 75, 77, 78]], [42, [66, 68, 69, 73, 76, 78]], [45, [67, 69, 71, 72, 76, 79]]],
    [[44, [67, 68, 72, 74, 75, 79]], [47, [66, 70, 71, 75, 77, 78]], [38, [66, 68, 69, 73, 74, 78]], [41, [65, 69, 71, 72, 76, 77]]],
    [[44, [67, 68, 70, 72, 75, 79]], [46, [67, 70, 72, 75, 77, 79]], [36, [67, 70, 72, 74, 75, 79]], [39, [67, 69, 70, 74, 75, 79]]],
    [[42, [66, 68, 69, 73, 76, 78]], [45, [67, 69, 71, 72, 76, 79]], [36, [67, 70, 72, 74, 75, 79]], [43, [67, 69, 72, 74, 77, 79]]]] },
  { name: '深淵の灯', en: 'Abyssal Lantern', sec: [ // 始まり：Em9 C△9/E D(add9)/E Em9／展開：C△9 D6/9 Bm7 Em9／サビ：C△7♯11 D6/9 G△9 B7sus4／結び：Am9 C△7♯11 B7sus4 Em9
    [[40, [66, 67, 71, 74, 76, 78]], [40, [67, 71, 72, 74, 76, 79]], [40, [64, 66, 69, 74, 76, 78]], [40, [66, 67, 71, 74, 76, 78]]],
    [[36, [67, 71, 72, 74, 76, 79]], [38, [66, 69, 71, 74, 76, 78]], [47, [66, 69, 71, 74, 78, 81]], [40, [66, 67, 71, 74, 76, 78]]],
    [[36, [66, 67, 71, 72, 76, 78]], [38, [66, 69, 71, 74, 76, 78]], [43, [66, 67, 69, 71, 74, 78]], [47, [66, 69, 71, 73, 76, 78]]],
    [[45, [67, 69, 71, 72, 76, 79]], [36, [66, 67, 71, 72, 76, 78]], [47, [66, 69, 71, 73, 76, 78]], [40, [66, 67, 71, 74, 76, 78]]]] }
];
const hz=m=>440*2**((m-69)/12);
const AU={c:null,on:true,song:0,i:0,chord:PROGS[0].sec[0][0],pad:null,nextAt:0,
 init(ctx){if(this.c)return;const C=this.c=ctx||new (window.AudioContext||window.webkitAudioContext)();
  const sh=C.createWaveShaper(),n=1025,v=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*1.6,a=Math.abs(x);v[i]=Math.sign(x)*(a<.7?a:.7+.29*Math.tanh((a-.7)/.29))}sh.curve=v;
  const pre=C.createGain();pre.gain.value=1/1.6;this.out=C.createGain();this.out.gain.value=this.on?1.25:0;this.out.connect(pre);pre.connect(sh);sh.connect(C.destination);
  const len=C.sampleRate*2.8|0,ir=C.createBuffer(2,len,C.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let y=0;for(let i=0;i<len;i++){const t=i/len;y+=((Math.random()*2-1)-y)*(.55-.42*t);d[i]=y*Math.pow(1-t,2.6)*Math.min(1,i/400)}}
  const cv=C.createConvolver();cv.buffer=ir;const w=C.createGain();w.gain.value=.5;cv.connect(w);w.connect(this.out);this.rev=cv;
  const nb=C.createBuffer(1,C.sampleRate,C.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;this.noise=nb},
 wake(){if(!this.c)this.init();if(this.c.state==='suspended')this.c.resume()},
 set(on){this.on=on;if(this.c){const g=this.out.gain;g.setTargetAtTime(on?1.25:0,this.c.currentTime,.06)}},
 // ひとつの音。音量は必ず 0 から始める（はじめの値の 1 が漏れると「プチッ」と鳴る）
 v(f,t,o={}){const C=this.c,g=C.createGain();g.gain.value=0;const a=o.a??.006,d=o.d??.5,p=o.g??.1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.setTargetAtTime(0,t+a+(o.h||0),d/3);
  const end=t+a+(o.h||0)+d*2.6;let src;if(o.noise){src=C.createBufferSource();src.buffer=this.noise;src.loop=true}else{src=C.createOscillator();src.type=o.type||'sine';src.frequency.value=f;if(o.to){src.frequency.setValueAtTime(f,t);src.frequency.exponentialRampToValueAtTime(o.to,t+(o.tt||.4))}}
  let n=src;if(o.lp||o.bp){const b=C.createBiquadFilter();b.type=o.bp?'bandpass':'lowpass';b.Q.value=o.q||.7;const F=o.bp||o.lp;b.frequency.value=F;if(o.lp2){b.frequency.setValueAtTime(F,t);b.frequency.exponentialRampToValueAtTime(o.lp2,t+(o.lt||.3))}n.connect(b);n=b}
  n.connect(g);let z=g;if(o.pan&&C.createStereoPanner){const s=C.createStereoPanner();s.pan.value=o.pan;g.connect(s);z=s}z.connect(this.out);if(o.wet!==0){const w=C.createGain();w.gain.value=o.wet??.5;z.connect(w);w.connect(this.rev)}src.start(t);src.stop(end)},
 // 元素の楽器
 inst(e,m,t,g=.13,pan=0){const f=hz(m);
  if(e===0){this.v(f,t,{type:'sawtooth',g:g*.62,d:.55,lp:f*7,lp2:f*1.6,lt:.25,pan});this.v(f*2,t,{g:g*.28,d:.22,pan})}
  else if(e===1){this.v(f,t,{g:g*1.05,d:1.15,pan,wet:.7});this.v(f*3,t,{g:g*.16,d:.3,pan});this.v(f*1.003,t+.09,{g:g*.3,d:.9,pan:-pan})}
  else if(e===2){this.v(f,t,{type:'triangle',a:.05,g:g*.8,d:.9,pan,wet:.8});this.v(0,t,{noise:1,bp:f*2,q:5,a:.05,g:g*.5,d:.4,pan})}
  else if(e===3){this.v(f/2,t,{type:'triangle',g:g*1.5,d:.5,lp:900,pan});this.v(f,t,{g:g*.42,d:.14,pan});this.v(95,t,{to:48,tt:.12,g:g*1.3,d:.2,wet:.1})}
  else if(e===4){[1,2.01,3.02,5.1].forEach((r,i)=>this.v(f*r*2,t+i*.012,{g:g*[.6,.3,.18,.08][i],d:1.5-.25*i,pan,wet:.8}))}
  else if(e===5){this.v(f/2,t,{type:'sawtooth',a:.34,g:g*.7,d:.3,lp:300,lp2:1500,lt:.34,pan});this.v(f/2*1.059,t,{type:'triangle',a:.34,g:g*.35,d:.3,pan})}
  else this.v(f*2,t,{a:.02,g:g*.9,d:2.2,pan,wet:.9})},
 now(){return this.c.currentTime+.02},
 start(){if(!this.c)return;this.song=Math.random()*PROGS.length|0;this.i=-1;this.turn()},
 stop(){if(this.pad){this.pad.gain.setTargetAtTime(0,this.c.currentTime,.5);this.pad=null}},
 // 手番が替わるたびに和音を進める。始まり→展開→始まり→結び
 turn(){if(!this.c)return;this.i=(this.i+1)%16;const P=PROGS[this.song].sec;this.bed(P[[0,1,0,3][this.i>>2]][this.i%4])},
 bed(ch,g=.03){this.chord=ch;const C=this.c,t=this.now();if(this.pad)this.pad.gain.setTargetAtTime(0,t,.7);const r=C.createGain();r.gain.value=1;r.connect(this.out);const w=C.createGain();w.gain.value=.6;r.connect(w);w.connect(this.rev);this.pad=r;
  [ch[0]+12,...[0,2,3].map(j=>ch[1][j]-12)].forEach((m,i)=>{for(const d of[-3,3]){const o=C.createOscillator(),e=C.createGain(),f=C.createBiquadFilter();o.type='triangle';o.frequency.value=hz(m);o.detune.value=d;f.frequency.value=760;e.gain.value=0;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(i?g:g*1.5,t+1.6);e.gain.setTargetAtTime(g*.45,t+7,6);o.connect(f);f.connect(e);e.connect(r);o.start(t);o.stop(t+60)}});
  this.nextAt=t+1.4},
 // 手が止まっているあいだ、遠くで竪琴がときどき鳴る
 tick(){if(!this.c||!this.pad||this.c.state!=='running')return;const t=this.c.currentTime;if(t<this.nextAt)return;const n=this.chord[1],k=Math.random()*4|0;[0,1,2].slice(0,1+(Math.random()*3|0)).forEach((j,i)=>this.v(hz(n[(k+j)%6]+(j===2?12:0)),t+.05+i*.42,{g:.022,d:1.6,pan:(Math.random()-.5)*.8,wet:.9}));this.nextAt=t+2.1+Math.random()*1.6},
 pick(){if(this.c)this.v(hz(this.chord[1][2]+12),this.now(),{g:.028,d:.12,wet:.3})},
 lay(){if(this.c)this.v(0,this.now(),{noise:1,bp:1900,q:.8,a:.004,g:.05,d:.07,wet:.15})},
 // 重ねた枚数だけ弦が増える
 put(e,n,light){if(!this.c)return;const t=this.now(),c=this.chord[1];for(let i=0;i<n;i++)this.inst(light&&i===n-1?4:e,c[i+1],t+i*.06,.12-.012*n,(i-1.5)*.18);if(n>1)this.v(hz(this.chord[0]+12),t,{type:'triangle',g:.1,d:.7,lp:500})},
 steal(){if(!this.c)return;const t=this.now();[2,3,5].forEach((j,i)=>this.v(hz(this.chord[1][j]+12),t+.05*i,{type:'triangle',g:.05,d:.35,lp:3200}))},
 // 反対の波が打ち消し合う：二つの音が寄って、ふっと消え、光がこぼれる
 ann(){if(!this.c)return;const t=this.now(),c=this.chord[1],a=hz(c[0]-12),b=hz(c[4]),m=hz(c[2]);this.v(a,t,{type:'sawtooth',to:m,tt:.42,a:.03,h:.3,g:.07,d:.08,lp:1500});this.v(b,t,{to:m,tt:.42,a:.03,h:.3,g:.11,d:.08});this.v(0,t+.42,{noise:1,bp:2600,q:.5,a:.01,g:.16,d:.35,wet:.8});this.v(70,t+.42,{to:34,tt:.3,g:.24,d:.4,wet:.2});[5,3,4,2,5].forEach((j,i)=>this.v(hz(c[j]+24),t+.5+i*.07,{g:.035,d:1.3,pan:(i-2)*.3,wet:1}))},
 dark(){if(this.c){this.inst(5,this.chord[1][1],this.now(),.13)}},
 pure(){if(!this.c)return;const t=this.now();this.inst(6,this.chord[1][2],t,.1);this.inst(6,this.chord[1][5],t+.16,.06)},
 truth(e,me){if(!this.c)return;const P=PROGS[this.song].sec[2],ch=P[me?0:3];this.bed(ch,.045);const t=this.now();this.v(hz(ch[0]),t,{type:'triangle',g:.2,d:2.4,lp:420});ch[1].forEach((m,i)=>{this.inst(e,m,t+i*.085,.085,(i-2.5)*.2);this.v(hz(m+12),t+.25+i*.085,{g:.03,d:2.2,wet:1,pan:(2.5-i)*.25})});this.inst(4,ch[1][5],t+.62,.1)},
 end(win){if(!this.c)return;const P=PROGS[this.song].sec[2];(win?[0,1,2]:[3]).forEach((j,q)=>{const ch=P[j],t=this.now()+q*1.5;this.v(hz(ch[0]),t,{type:'triangle',g:.16,d:2.2,lp:420});ch[1].forEach((m,i)=>this.inst(win?[1,0,4][q]:1,m-(win?0:12),t+i*(win?.07:.16),win?.075:.06,(i-2.5)*.2))})}};
window.AU=AU;
})();
