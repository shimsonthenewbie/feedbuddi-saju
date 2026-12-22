import { getFourPillars } from '../../src/engine/calendar'
let s=12345; const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/2**32}
const out:any[]=[]
for(let i=0;i<20000;i++){const y=1900+Math.floor(rnd()*150),m=1+Math.floor(rnd()*12),d=1+Math.floor(rnd()*28);
 out.push([y,m,d,getFourPillars(y,m,d,12,0).slice(0,3)])}
console.log(JSON.stringify(out))
