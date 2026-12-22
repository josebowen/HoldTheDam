import * as M from '../src/model.js'; import { writeFileSync } from 'node:fs'; import assert from 'node:assert';
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ${b}`);
// Textbook check (OpenStax Example 2.27, a trough end in feet): 748.8 lb
near(62.4*M.integrate(x=>x*(8-8/3*x),0,3),748.8);
near(62.4*M.integrate(x=>x*(1250-2*(x+10)/3),0,540)||0,62.4*M.integrate(x=>x*(1250-2*(x+10)/3),0,540));
const ps=s=>M.parse(s); near(ps('3+0.5x').f(4),5); near(ps('2(x+1)^2').f(2),18); near(ps('-x^2').f(3),-9); near(ps('10 − x/2').f(4),8); near(ps('x/2(4)').f(4),8);
assert(ps('3+').err&&ps('sin(x)').err&&ps('(2').err&&ps('').err); assert(Number.isNaN(M.val('x')));
let n=0,wrongFull=0;
for(const {g,r} of [...M.POOL1,...M.POOLC]) for(const ax of ['surf','top','sill']){ const K=M.key(g,ax);
  const c=M.check(g,ax,{s:K.sT,w:K.wT,a:M.n2(K.a),b:M.n2(K.b)}); assert(c.all,JSON.stringify([g,ax,K])); near(c.F,M.force(g)); n++;
  // answers written for a different axis never pass
  for(const k of ['surf','top','sill']) if(k!==ax){const q=M.key(g,k); const z=M.check(g,ax,{s:q.sT,w:q.wT,a:M.n2(q.a),b:M.n2(q.b)}); if(z.s.ok||z.w.ok) wrongFull++;}
}
assert.equal(wrongFull,0);
// codes: perfect answers get full marks, blank gets zero
const abc='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; const seen=new Set(),errs={},eff={}; const dump=[];
for(let i=0;i<20000;i++){let c='',k=i*7919+13;for(let j=0;j<5;j++){c+=abc[k%31];k=Math.floor(k/31)+i*3;}
 const v=M.version(c); assert.deepEqual(v,M.version(c)); seen.add(JSON.stringify([v.g,v.r,v.g2,v.ax2,v.err])); errs[v.err]=(errs[v.err]||0)+1;
 const ax=['surf','top','sill'][i%3],K=M.key(v.g,ax),K2=M.key(v.g2,v.ax2),R=M.sheet(v.g2,v.ax2,v.err); eff[R.effect]=(eff[R.effect]||0)+1;
 const A={ax,s:K.sT,w:K.wT,a:''+K.a,b:''+K.b,why:0,whyT:'x',factor:Math.round(M.riseFactor(v.g,v.r)*20)/20,parts:M.partsChanged(ax),err:v.err,fix:{e:v.err=='s'?K2.sT:K2.wT,a:''+K2.a,b:''+K2.b},effect:R.effect};
 const s=M.score(v,A); assert.equal(s.auto,16,c); assert.equal(s.max,16); assert.equal(M.score(v,{}).auto,0);
 // only one error option scores
 for(const e of ['s','w','l','ok']) if(e!==v.err) assert.equal(M.score(v,{...A,err:e}).lines.find(l=>l.id=='e').pts,0);
 if(i<3000) dump.push({g:v.g,r:v.r,F:M.force(v.g),f:M.riseFactor(v.g,v.r),mid:M.midRule(v.g),g2:v.g2,ax2:v.ax2,err:v.err,sh:[R.sT,R.wT,R.a,R.b],ratio:R.ratio,effect:R.effect,keys:Object.fromEntries(['surf','top','sill'].map(a=>{const q=M.key(v.g,a);return[a,[q.sT,q.wT,q.a,q.b]]}))});
}
writeFileSync('test/dump.json',JSON.stringify(dump));
console.log({setups:n,part1:M.POOL1.length,part2:M.POOL2.length,combos:M.POOL1.length*M.POOL2.length,distinctIn20000:seen.size,errs,eff});
