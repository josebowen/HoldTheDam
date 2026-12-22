import p from 'puppeteer-core'; import { mkdirSync, readFileSync } from 'node:fs';
const [W,H,tag]=[+process.argv[2],+process.argv[3],process.argv[4]]; mkdirSync('test/out',{recursive:true});
const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-certificate-errors'],protocolTimeout:240000});
const pg=await b.newPage(); await pg.setViewport({width:W,height:H}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>m.type()=='error'&&!/ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));
await pg.goto('file://'+process.cwd()+'/index.html',{waitUntil:'domcontentloaded'}); await new Promise(r=>setTimeout(r,1500));
const ff=(f,w,file,st='normal')=>`@font-face{font-family:"${f}";font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${readFileSync('node_modules/@fontsource/'+file).toString('base64')})}`;
await pg.addStyleTag({content:[400,500,600,700].map(w=>ff('Barlow',w,`barlow/files/barlow-latin-${w}-normal.woff2`)).join('')+ff('Barlow Condensed','600 700','barlow-condensed/files/barlow-condensed-latin-700-normal.woff2')+ff('STIX Two Text',400,'stix-two-text/files/stix-two-text-latin-400-normal.woff2')+ff('STIX Two Text',400,'stix-two-text/files/stix-two-text-latin-400-italic.woff2','italic')});
await pg.evaluate(()=>document.fonts.ready); await pg.evaluate(()=>{__demo.stop();__fast=1;});
let n=0; const shot=async(name,snap=1)=>{await pg.evaluate(s=>s?__demo.shot():__demo.draw(),snap);const o=await pg.evaluate(()=>[...document.querySelectorAll('#panel,#title,#modal article,.int,.head')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position=='fixed').filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.className));if(o.length)console.log('OVERFLOW',name,o);await pg.evaluate(async()=>{const c=document.querySelector('#gl');__demo.draw();let i=document.querySelector('#snap');if(!i){i=new Image();i.id='snap';i.style.cssText='position:fixed;inset:0;width:100%;height:100%';c.after(i);}i.src=c.toDataURL('image/jpeg',.9);await i.decode();});await pg.screenshot({path:`test/out/${tag}_${String(n++).padStart(2,'0')}_${name}.jpg`,type:'jpeg',quality:80});};
const click=(q,i=0)=>pg.evaluate((q,i)=>{const e=[...document.querySelectorAll(q)][i];if(!e)throw Error('missing '+q);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),h=(document.querySelector('#snap')&&(document.querySelector('#snap').style.pointerEvents='none'),document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));if(e.disabled)throw Error('disabled '+q);if(!(h===e||e.contains(h)||h?.contains(e)))throw Error('covered '+q+' by '+(h&&(h.id||h.className||h.tagName)));e.click();},q,i);
const type=(q,t)=>pg.evaluate((q,t)=>{const e=document.querySelector(q);e.focus();e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}));e.blur();},q,t);
const adv=(s,d)=>pg.evaluate((s,d)=>__demo.advance(s,d),s,d); const wait=ms=>new Promise(r=>setTimeout(r,ms)); const rad=(n,v)=>click(`input[name=${n}][value="${v}"]`);
const st=()=>pg.evaluate(()=>({step:__demo.S?.step,score:__demo.S?.sc?.auto,trail:__demo.S?.trail?.map(t=>[t.hold,t.c.all])}));
const K=(ax,g='g')=>pg.evaluate((ax,g)=>{const S=__demo.S,k=__demo.M.key(S.v[g],ax);return {s:k.sT,w:k.wT,a:''+k.a,b:''+k.b}},ax,g);
await shot('title'); if(process.argv[5])process.exit();
// coach: wrong (ignores submergence) then right
await click('[data-act=coach]'); await click('#dock [data-act=rec]'); await type('#pr','4'); await click('#dock [data-act=rec]'); await rad('ax','top'); await shot('c1'); await click('#nx');
let k=await K('top'); await click('[data-act=hint]'); await type('#is','x'); await type('#iw',k.w); await type('#ia',k.a); await type('#ib',k.b); await rad('conf',2); await shot('c2'); await click('#nx');
await adv(2.4); await shot('fail1',0); await adv(.7); await shot('fail2',0); await adv(2.4); await shot('fail3',0); await wait(700); await adv(3); await wait(200); await shot('c2_wrong'); console.log(await st());
await type('#is',k.s); await rad('conf',1); await click('#nx'); await adv(3.6); await shot('hold',0); await wait(700); await adv(3); await shot('c2_right'); console.log(await st());
await click('[data-act=toPredict]'); await type('#fd','2'); await rad('pt','s'); await rad('conf',1); await shot('c3'); await click('#nx'); await adv(4); await shot('c3_after',0); await click('[data-act=toDebrief]'); await shot('c4');
// exam from the real start screen
await click('#panel [data-act=intro]'); await shot('intro'); await type('#vc','DEMO7'); await click('[data-act=startExam]'); await click('#dock [data-act=rec]'); await type('#pr','3'); await click('#dock [data-act=rec]');
k=await K('surf'); await rad('ax','surf'); await type('#is',k.s); await type('#iw',k.w); await type('#ia',k.a); await type('#ib',k.b); await rad('why',0); await rad('conf',2); await shot('e1'); await click('[data-act=lock]');
const f=await pg.evaluate(()=>__demo.M.riseFactor(__demo.S.v.g,__demo.S.v.r)); await type('#fd',(Math.round(f*20)/20).toFixed(2)); await rad('pt','w'); await rad('pt','l'); await rad('conf',1); await shot('e2'); await click('[data-act=lock]');
const v=await pg.evaluate(()=>({err:__demo.S.v.err,ax:__demo.S.v.ax2,eff:__demo.M.sheet(__demo.S.v.g2,__demo.S.v.ax2,__demo.S.v.err).effect})); console.log(v);
await rad('err',v.err); if(v.err!='ok'){const q=await K(v.ax,'g2'); if(v.err=='l'){await type('#fa',q.a);await type('#fb2',q.b);}else await type('#fe',q[v.err]);} await rad('eff',v.eff); await rad('conf',2); await shot('e3'); await click('[data-act=lock]');
await type('#tx','No. <b>More</b> of the gate is deep.'); await shot('e4'); await click('[data-act=lock]'); console.log(await st()); await shot('sub'); await click('#panel [data-act=report]'); await rad('hand',3); await shot('report');
await pg.evaluate(()=>{const m=document.querySelector('#modal');m.scrollTop=m.scrollHeight}); await shot('report_end'); await click('#modal [data-act=how]'); await shot('how');
// blank exam, timeout path, and sample
await pg.evaluate(()=>{__demo.act.home();});  await click('#title [data-act=sample]'); await shot('sample'); await pg.evaluate(()=>{document.querySelector('#modal').scrollTop=800}); await shot('sample2');
await click('[data-act=examTest2]'); await adv(5); await shot('sampletest',0);
await pg.evaluate(()=>{__demo.startExam('ABCDE',10);__demo.S.end=Date.now()-1}); await wait(1200); console.log('timeout',await st()); await click('#panel [data-act=report]'); await shot('blank');
// every version type opens without error
await pg.evaluate(()=>{for(let i=0;i<150;i++){__demo.startExam(__demo.M.newCode(),0);__demo.S.A.ax=['surf','top','sill'][i%3];__demo.S.A.s='x';__demo.S.A.err='w';for(const s of ['e2','e3','e4'])0;__demo.S.end=1;}});
console.log('errors',errs); await b.close();
