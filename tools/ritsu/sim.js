// 13戦の通し：node sim.js 種類 始まりの番号 秒 → 勝った数／回した数
const {run}=require('./run.js');const [,,kind,s0,sec]=process.argv;
const T={max:40,heal:3,rest:10,hp:[6,12,19,27],atk:[3.5,5,7,8.5],boss:2.2,fin:1.1};
const o={rand:['rand',{}],greedy:['greedy',{}],read:['read',{}],nosk:['read',{noSk:1}],nocard:['read',{noCard:1}]}[kind];
let n=0,w=0,t=Date.now();const at=Array(14).fill(0);while(Date.now()-t<sec*1e3&&n<400){const R=run(o[0],+s0+n*7919,T,o[1]);n++;w+=R.win;at[R.at]++}
console.log(JSON.stringify({kind,s0,n,w,at}));
