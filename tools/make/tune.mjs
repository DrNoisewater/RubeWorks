// Tries many placements of a level's pieces and reports the most forgiving solution: node tools/make/tune.mjs <level id> [tries] [how far to wander]
import { levels, machineOf } from '../../web/js/levels.js'; import { DEFS } from '../../web/js/sim.js'; import { play as go, solution as solPut, won } from '../../test/play.mjs'; import { doneAt } from '../../web/js/puzzle.js';
const play = (l, put, w = [], T = 60) => go(l, put, { wires: w.map(o => [o.a, o.b]), tuned: !put.raw, T });
const [id,N,R]=[process.argv[2],+(process.argv[3]||800),+(process.argv[4]||2.5)], l=levels().find(l=>l.id===id), g=v=>Math.round(v*4)/4; const base=solPut(l), wires=(l.solw||[]).map(([a,b])=>({a,b,k:'wire'})); const W=l.board==='s'?13:19;
const ok=[]; const t0=Date.now(); const try1=(c,s,r)=>c.map(q=>({...q,x:Math.max(-W,Math.min(W,g(q.x+(Math.random()*2-1)*s))),y:Math.max(0,g(q.y+(Math.random()*2-1)*s)),r:DEFS[q.t].norot?0:Math.round((q.r+(Math.random()*2-1)*r)/5)*5}));
for(let i=0;i<N&&Date.now()-t0<90000;i++){const p=try1(base,R,22); const s=play(l,p,wires,30); if(won(l,s)) ok.push(p);}
console.log(id,'success',ok.length,'of',N); // robustness of each success
let best=null; for(const p of ok.slice(0,25)){let c=0;for(let k=0;k<12;k++){const s=play(l,try1(p,.3,6),wires,30); if(won(l,s))c++;} if(!best||c>best.c)best={c,p};}
if(best){const s=play(l,best.p,wires,40);console.log('best',best.c+'/12',JSON.stringify(Object.fromEntries(best.p.map(q=>[q.id,[q.x,q.y,q.r]]))),'t',doneAt(l,s).toFixed(1))}
