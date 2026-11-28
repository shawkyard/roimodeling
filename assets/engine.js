/* ROI Modeling engine — one governed calculation used by every surface. */
(function(root){
const CH={ecom:'E-commerce',store:'In-store POS',email:'Email / Mobile',cpg:'CPG'};
function defaults(){return{
  mode:'deal',brand:'Sample brand',approver:'',
  ch:{ecom:{on:1,rev:250000000,aov:85,pf:3.2,gm:45,conv:0,vis:0,cr:2},
      store:{on:0,rev:0,aov:60,pf:4,gm:40,conv:0,vis:0,cr:2},
      email:{on:0,rev:0,aov:70,pf:3,gm:45,conv:0,vis:0,cr:2},
      cpg:{on:0,rev:0,aov:25,pf:6,gm:35,conv:1,vis:0,cr:1}},
  known:0,knownN:0,
  enroll:30,active:50,la:10,lf:10,
  rw:5,rwm:50,mkt:2,lab:2,saas:180000,impl:150000,other:120000,
  peak:2,ramp:1,ret:85,
  ladder:[0,0,0,0,0,0,0,0,0,0],approvedAt:''
}}
const n=v=>{v=+v;return isFinite(v)?v:0};
function compute(s){
  const chans=[];let R=0,N=0,orders=0,gmw=0;
  for(const k in CH){const c=s.ch[k];if(!c||!c.on)continue;
    const aov=n(c.aov),pf=n(c.pf),rev=c.conv?n(c.vis)*n(c.cr)/100*aov:n(c.rev);
    const cust=aov>0&&pf>0?rev/(aov*pf):0,ord=aov>0?rev/aov:0;
    chans.push({k,name:CH[k],rev,aov,pf,gm:n(c.gm),cust,ord});R+=rev;N+=cust;orders+=ord;gmw+=rev*n(c.gm)/100}
  const errors=[];
  if(!chans.length)errors.push('Select at least one revenue channel.');
  chans.forEach(c=>{if(c.rev<=0)errors.push(`${c.name}: enter annual revenue.`);if(c.aov<=0||c.pf<=0)errors.push(`${c.name}: AOV and purchase frequency must be above zero.`)});
  if(s.known&&n(s.knownN)>0)N=n(s.knownN);
  const GM=R>0?gmw/R:0,S=N>0?R/N:0;
  const enrolled=N*n(s.enroll)/100,active=enrolled*n(s.active)/100,B=active*S;
  const incA=B*n(s.la)/100,incF=B*n(s.lf)/100,I=incA+incF,P=I*GM;
  const rwGross=I*n(s.rw)/100,rwNet=rwGross*n(s.rwm)/100,mkt=I*n(s.mkt)/100,lab=I*n(s.lab)/100;
  const fixed=n(s.saas)+n(s.other),impl=n(s.impl);
  const C1=fixed+impl+mkt+lab+rwNet,Crec=C1-impl;
  const net=P-C1,roi=C1>0?net/C1*100:0;
  const payback=P>0?C1/(P/12):Infinity;
  const varRate=R>0?(mkt+lab+rwNet)/R:0,pRate=R>0?P/R:0;
  const beRev=pRate-varRate>0?(fixed+impl)/(pRate-varRate):Infinity;
  let verdict='NOT YET';
  if(roi>=100&&payback<=18)verdict='GO';else if(roi>0)verdict='CONDITIONAL';
  const guard=roi>1000||payback<0.5;
  if(N>0&&N<20000)errors.length||0;
  // five-year
  const yrs=[];let tP=0,tC=0,tI=0;
  for(let y=1;y<=5;y++){
    const pk=Math.max(1,n(s.peak)),rp=Math.max(.1,n(s.ramp));
    const f=y<=pk?Math.min(1,rp*y/pk):Math.pow(n(s.ret)/100,y-pk);
    const en=enrolled*f,ac=en*n(s.active)/100,iy=I*f,py=P*f;
    const cy=fixed+(y===1?impl:0)+(mkt+lab+rwNet)*f;
    yrs.push({y,en,ac,I:iy,P:py,C:cy,net:py-cy,roi:cy>0?(py-cy)/cy*100:0});tP+=py;tC+=cy;tI+=iy}
  return{chans,R,N,orders,GM,S,enrolled,active,B,incA,incF,I,P,rwGross,rwNet,mkt,lab,fixed,impl,C1,Crec,net,roi,payback,beRev,verdict,guard,small:N>0&&N<20000,errors,yrs,
    five:{I:tI,P:tP,C:tC,net:tP-tC,roi:tC>0?(tP-tC)/tC*100:0}}
}
function sensitivity(s){
  const base=compute(s).net,keys=[['la','AOV lift'],['lf','Frequency lift'],['enroll','Enrollment rate'],['active','Active rate'],['aov','Average order value'],['pf','Purchase frequency'],['gm','Gross margin']];
  return keys.map(([k,label])=>{const t=JSON.parse(JSON.stringify(s));
    if(['aov','pf','gm'].includes(k)){for(const c in t.ch)if(t.ch[c].on)t.ch[c][k]*=.8;if(k!=='gm'){/* hold revenue: customers change */}}
    else t[k]*=.8;
    return{k,label,delta:compute(t).net-base}}).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
}
function money(v){if(!isFinite(v))return'—';const a=Math.abs(v),s=v<0?'−':'';
  if(a>=1e9)return s+'$'+(a/1e9).toFixed(2)+'B';if(a>=1e6)return s+'$'+(a/1e6).toFixed(a>=1e8?0:a>=1e7?1:2)+'M';if(a>=1e4)return s+'$'+Math.round(a/1e3)+'K';return s+'$'+Math.round(a).toLocaleString('en-US')}
function num(v){return isFinite(v)?Math.round(v).toLocaleString('en-US'):'—'}
const api={CH,defaults,compute,sensitivity,money,num};
if(typeof module!=='undefined')module.exports=api;else root.ROI=api;
})(this);
