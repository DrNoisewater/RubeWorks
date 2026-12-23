// Grows new random machines, keeping only ones whose finale is reached: node tools/make/grow.mjs <seed> <how many> <out file> <seconds>
// Then node tools/make/pack.mjs <out files> writes web/js/recipes.js. New recipes need new puzzles: run carve.mjs and picks.mjs after.
import { build } from '../../web/js/invent.js'; import { Sim } from '../../web/js/sim.js'; import fs from 'fs';
let rs=+process.argv[2]||1; const N=+process.argv[3]||5, out=process.argv[4], lim=+(process.argv[5]||600)*1000, t0=Date.now();
const rnd=()=>{rs=(rs*48271)%2147483647;return rs/2147483647};
// normal steps use codes 0..1295 (two base-36 digits); the finale is marked by the last code plus 3000 at build time
const reach=(m,ids,T)=>{const s=new Sim(m);while(s.t<T&&!s.done){s.step();if(s.n%12===0&&ids.every(i=>s.byId[i].act>=0))return s.t}return ids.every(i=>s.byId[i].act>=0)?s.t:0};
const good=[], stat={};
while(good.length<N&&Date.now()-t0<lim){ let codes=[],T=0,fail=0;const want=8+Math.floor(rnd()*5);
 while(codes.length<want&&fail<40){ const c=Math.floor(rnd()*1296), m=build([...codes,c]); if(!m){fail+=.25;continue} const k=m.trail[m.trail.length-1]; const t=reach(m,[m.key],T+13); stat[k]=stat[k]||[0,0];stat[k][1]++; if(t&&t<48){stat[k][0]++;codes.push(c);T=t;fail=0;}else{fail++; if(fail>14&&codes.length>3&&rnd()<.3){codes.pop();fail=6;}} }
 if(codes.length<6)continue; let m=build(codes);
 // finish on a signal
 for(let i=0;i<60&&m.cur.k!=='sig';i++){const c=Math.floor(rnd()*1296),q=build([...codes,c]);if(!q||q.cur.k!=='sig')continue;const t=reach(q,[q.key],T+13);if(t){codes.push(c);T=t;m=q}} if(m.cur.k!=='sig')continue;
 for(let i=0;i<40;i++){const c=3000+Math.floor(rnd()*1296*0.6);const q=build([...codes,c]);if(!q)continue;const ids=q.wires.filter(w=>w.a===m.cur.id).map(w=>w.b);const t=reach(q,ids,T+9);if(t){const all=[...codes,c];const s=new Sim(q);while(s.t<70&&!s.done)s.step();const e=s.log.length;if(e<14)break;good.push(all);if(out)fs.appendFileSync(out,JSON.stringify(all)+'\n');console.log(good.length,'parts',q.parts.length,'steps',e,'t',t.toFixed(0),q.trail.join('>'));break}}
}
console.log(JSON.stringify(stat)); console.log('time',((Date.now()-t0)/1000).toFixed(0));
