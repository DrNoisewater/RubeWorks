// Checks that each 'Next step' card in the sandbox really gets reached: node tools/make/steps.mjs
import { step, CARDS } from '../../web/js/invent.js'; import { Sim } from '../../web/js/sim.js'; import { exits, ports } from '../../web/js/ports.js';
// does each card, placed after a typical lead-in, actually get reached?
let id=0; const uid=()=>'u'+(id++); const run=(m,k)=>{const s=new Sim(m);while(!s.done&&s.t<40&&s.byId[k].act<0)s.step();return s.byId[k].act>=0};
const lead=kind=>{const a=step({rects:[],bx:19.2,by:23.4,cur:null,kind,seed:Math.floor(Math.random()*900),uid,near:[0,12]});return a};
const boxes=ps=>ps.map(p=>[p.x-1,p.y-1,p.x+1,p.y+1]);
for(const [set,start] of [['ball','marble'],['ball','hopper'],['ball','kick'],['sig','clock']]) for(const [k,n] of CARDS[set]){let ok=0,no=0,N=8;for(let i=0;i<N;i++){const a=lead(start);const b=step({rects:boxes(a.parts).filter(r=>set==='sig'),bx:19.2,by:23.4,cur:a.cur,kind:k,seed:Math.floor(Math.random()*900),uid,near:[a.cur.x??a.parts[0].x,a.cur.y??a.parts[0].y]});if(!b){no++;continue}const m={parts:[...a.parts,...b.parts],wires:[...a.wires,...b.wires]};if(b.key&&run(m,b.key))ok++;}
 console.log(start.padEnd(7),k.padEnd(9),'works',ok,'of',N-no,no?'(no room '+no+')':'');}
