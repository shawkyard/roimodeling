{
const {CH,defaults,compute,sensitivity,money,num}=ROI;
const $=id=>document.getElementById(id),Q=(s,r=document)=>[...r.querySelectorAll(s)];
const qs=new URLSearchParams(location.search);
if(qs.get('embed'))document.body.classList.add('embed');
let s=defaults();
try{const h=location.hash.match(/#s=([^&]+)/);if(h)s=Object.assign(defaults(),JSON.parse(decodeURIComponent(escape(atob(h[1])))))}catch(e){}
if(qs.get('mode')==='outreach')s.mode='outreach';
if(qs.get('brand'))s.brand=qs.get('brand');
let step=+(qs.get('step')||1),ack=false;
const RUNGS=[['Current average order value','Baseline'],['Current purchase frequency','Baseline'],['Reachable customers','Baseline'],['AOV improvement','Lift'],['Frequency improvement','Lift'],['Enrollment expectation','Lift'],['Active-member %','Lift'],['Channel mix','Net'],['Margin or contribution','Net'],['Program costs','Net']];
const pct=v=>Math.round(v)+'%',spct=v=>(v>0?'+':'')+Math.round(v)+'%';
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* setup */
$('chs').innerHTML=Object.entries(CH).map(([k,n])=>`<label class="chk"><input type="checkbox" data-ch="${k}"> ${n}</label>`).join('');
Q('[data-ch]').forEach(c=>{c.checked=!!s.ch[c.dataset.ch].on;c.addEventListener('change',()=>{s.ch[c.dataset.ch].on=c.checked?1:0;renderCh();refresh()})});
$('brand').value=s.brand;$('brand').addEventListener('input',e=>{s.brand=e.target.value||'this brand';refresh()});
Q('.mode').forEach(b=>b.addEventListener('click',()=>{s.mode=b.dataset.mode;renderTabs();refresh()}));

function renderCh(){
  $('chcards').innerHTML=Object.keys(CH).filter(k=>s.ch[k].on).map(k=>{const c=s.ch[k];return`
  <div class="box card"><div class="chname"><h3>${CH[k]}</h3>${k==='cpg'?'<span style="font-size:13px;color:var(--mut)">Indirect: capture customers via receipts or registrations</span>':''}</div>
  <div class="fields">
    ${c.conv?`<div class="f"><label>Annual visitors</label><input data-k="${k}.vis" inputmode="numeric" data-money value="${num(c.vis)}"></div>
    <div class="f"><label>Conversion rate <span>%</span></label><input data-k="${k}.cr" inputmode="decimal" value="${c.cr}"></div>`
    :`<div class="f" style="grid-column:span 2"><label>Annual revenue</label><div class="pre"><b>$</b><input data-k="${k}.rev" inputmode="numeric" data-money value="${num(c.rev)}"></div></div>`}
    <div class="f"><label>AOV</label><div class="pre"><b>$</b><input data-k="${k}.aov" inputmode="decimal" value="${c.aov}"></div></div>
    <div class="f"><label>Purchase frequency <span>/yr</span></label><input data-k="${k}.pf" inputmode="decimal" value="${c.pf}"></div>
    <div class="f"><label>Gross margin <span>%</span></label><input data-k="${k}.gm" inputmode="decimal" value="${c.gm}"></div>
  </div>
  <label class="toggle"><input type="checkbox" data-conv="${k}" ${c.conv?'checked':''}> Use conversion model (visitors × conversion rate × AOV)</label></div>`}).join('')||'<div class="box card">Select a revenue channel above to begin.</div>';
  Q('[data-k]',$('chcards')).forEach(i=>{i.addEventListener('input',()=>{const[k,f]=i.dataset.k.split('.');s.ch[k][f]=parseNum(i.value);refresh()});if(i.hasAttribute('data-money'))i.addEventListener('blur',()=>{i.value=num(parseNum(i.value))})});
  Q('[data-conv]').forEach(t=>t.addEventListener('change',()=>{s.ch[t.dataset.conv].conv=t.checked?1:0;renderCh();refresh()}));
}
const parseNum=v=>{const x=parseFloat(String(v).replace(/[^0-9.\-]/g,''));return isFinite(x)?x:0};

/* sliders and fixed inputs */
['enroll','active','la','lf','rw','rwm','mkt','lab','peak','ramp','ret'].forEach(k=>{const r=$(k);r.value=s[k];r.addEventListener('input',()=>{s[k]=+r.value;refresh()})});
['saas','impl','other'].forEach(k=>{const i=$(k);i.value=num(s[k]);i.addEventListener('input',()=>{s[k]=parseNum(i.value);refresh()});i.addEventListener('blur',()=>{i.value=num(s[k])})});
$('known').checked=!!s.known;$('knownN').value=s.knownN?num(s.knownN):'';
$('known').addEventListener('change',e=>{s.known=e.target.checked?1:0;refresh()});
$('knownN').addEventListener('input',e=>{s.knownN=parseNum(e.target.value);refresh()});
Q('.preset').forEach(b=>b.addEventListener('click',()=>{s.enroll=+b.dataset.e;s.active=+b.dataset.a;$('enroll').value=s.enroll;$('active').value=s.active;refresh()}));
$('approver').value=s.approver;$('approver').addEventListener('input',e=>{s.approver=e.target.value;refresh()});

/* ladder */
function renderRungs(){$('rungs').innerHTML=RUNGS.map(([t,p],i)=>`<button class="rg ${s.ladder[i]?'ok':''}" data-r="${i}" aria-pressed="${!!s.ladder[i]}"><i>${s.ladder[i]?'✓':i+1}</i>${t}<span class="ph">${p}</span></button>`).join('');
  Q('[data-r]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.r;s.ladder[i]=s.ladder[i]?0:1;if(s.ladder.every(Boolean))s.approvedAt=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});renderRungs();refresh()}))}

/* tabs */
const TABS=[[1,'Channels'],[2,'Assumptions'],[3,'Costs'],[4,'ROI analysis'],[5,'5-year outlook'],[6,'Outreach']];
function renderTabs(){
  document.body.classList.toggle('outreach',s.mode==='outreach');
  Q('.mode').forEach(b=>b.classList.toggle('on',b.dataset.mode===s.mode));
  const list=TABS.filter(t=>t[0]<6||s.mode==='outreach');
  if(step===6&&s.mode!=='outreach')step=5;
  $('tabs').innerHTML=list.map(([n,l])=>`<button class="tab ${n===step?'on':''} ${n<step?'done':''}" data-go="${n}"><i>${n}</i>${l}</button>`).join('');
  Q('.panel').forEach(p=>p.classList.toggle('on',+p.dataset.p===step));
  const max=list.length;$('next').textContent=step<max?'Next →':'Download PDF';
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){step=+g.dataset.go;renderTabs();refresh();scrollTo({top:document.querySelector('.tabs').offsetTop-72,behavior:'smooth'})}});
$('next').addEventListener('click',()=>{const max=s.mode==='outreach'?6:5;if(step<max){step++;renderTabs();refresh();scrollTo({top:document.querySelector('.tabs').offsetTop-72,behavior:'smooth'})}else printReport()});

/* outputs */
function vtext(r){if(r.errors.length)return'Complete the channel metrics to see a verdict.';
  if(r.verdict==='GO')return'Pays back its full year-1 cost inside 18 months with ROI above 100%. The economics support a loyalty investment.';
  if(r.verdict==='CONDITIONAL')return'Positive, but thin. Tighten costs or raise engagement before committing.';
  return isFinite(r.beRev)?`At these inputs the program loses money. It breaks even at about ${money(r.beRev)} in annual revenue.`:'At these inputs the lift never covers variable costs. Raise the lift or margin, or lower reward costs.'}
function refresh(){
  const r=compute(s),ok=!r.errors.length,okL=s.ladder.filter(Boolean).length;
  const out={R:money(r.R),orders:num(r.orders),N:num(r.N),enroll:pct(s.enroll),active:pct(s.active),la:spct(s.la),lf:spct(s.lf),enrolled:num(r.enrolled),activeN:num(r.active),
    incA:money(r.incA),incF:money(r.incF),I:money(r.I),rw:s.rw+'%',rwGross:money(r.rwGross),rwm:pct(s.rwm),rwNet:money(r.rwNet),mkt:s.mkt+'%',mktD:money(r.mkt),lab:s.lab+'%',labD:money(r.lab),
    fixedAll:money(r.fixed+r.impl),ops:money(r.mkt+r.lab),C1:money(r.C1),net:ok?money(r.net):'—',netM:ok?money(r.net):'—',roi:ok?spct(r.roi):'—',
    payback:ok?(isFinite(r.payback)?(r.payback<10?r.payback.toFixed(1):Math.round(r.payback))+' mo':'Not reached'):'—',P:money(r.P),
    verdict:ok?r.verdict:'—',vtext:vtext(r),brand:s.brand||'this brand',peak:'Year '+s.peak,ramp:(+s.ramp).toFixed(1)+'×',ret:pct(s.ret),
    ladderline:s.mode==='outreach'?'Preliminary economic fit assessment: inputs are estimates from public numbers, to be corrected by the buyer.':okL===10?`Calculated using assumptions approved by ${s.approver||'the buyer'} on ${s.approvedAt}.`:`Draft: ${okL} of 10 assumptions approved on the Reasonableness Ladder™.`};
  Q('[data-o]').forEach(e=>{const v=out[e.dataset.o];if(v!=null)e.textContent=v});
  $('nTag').textContent=s.known&&s.knownN?'Known':'Est';$('knownWrap').style.display=s.known?'block':'none';
  $('err').style.display=ok?'none':'block';$('err').textContent=r.errors.join(' ');
  $('small').style.display=r.small?'block':'none';
  Q('input[type=range]').forEach(i=>{const p=(i.value-i.min)/(i.max-i.min)*100;i.style.setProperty('--p',p+'%')});
  Q('.preset').forEach(b=>b.classList.toggle('on',+b.dataset.e===s.enroll&&+b.dataset.a===s.active));
  const cls=r.verdict==='GO'?'':r.verdict==='CONDITIONAL'?'mid':'no';
  $('verdict').className='verdict card '+cls;$('vpill').className='vpill '+(ok?cls:'mid');
  $('guard').style.display=ok&&r.guard&&!ack?'block':'none';
  if(ok&&r.guard&&!ack){Q('#verdict .vp').forEach(e=>e.textContent='CHECK');}
  $('inv').innerHTML=[['Software (annual SaaS)',s.saas],['Implementation (one-time)',s.impl],['Other annual costs',s.other],['Marketing reinvestment',r.mkt],['Operational labor',r.lab],['Net rewards cost',r.rwNet]].map(([a,b])=>`<tr><td>${a}</td><td class="r">${money(+b)}</td></tr>`).join('')+`<tr class="tot"><td>Total year-1 cost</td><td class="r">${money(r.C1)}</td></tr>`;
  $('perf').innerHTML=[['Total revenue in scope',money(r.R)],['Customers',num(r.N)],['Active members',num(r.active)+` (${(s.enroll*s.active/100).toFixed(0)}% of base)`],['Blended gross margin',(r.GM*100).toFixed(0)+'%'],['Gross incremental revenue',money(r.I)],['Incremental gross profit',money(r.P)]].map(([a,b])=>`<tr><td>${a}</td><td class="r">${b}</td></tr>`).join('');
  $('yrs').innerHTML=r.yrs.map(y=>`<tr><td>Year ${y.y}</td><td class="r">${num(y.en)}</td><td class="r">${num(y.ac)}</td><td class="r">${money(y.I)}</td><td class="r">${money(y.P)}</td><td class="r">${money(y.C)}</td><td class="r" style="color:${y.net<0?'var(--neg)':'inherit'}">${money(y.net)}</td><td class="r">${spct(y.roi)}</td></tr>`).join('')+`<tr class="tot"><td>5-year total</td><td></td><td></td><td class="r">${money(r.five.I)}</td><td class="r">${money(r.five.P)}</td><td class="r">${money(r.five.C)}</td><td class="r">${money(r.five.net)}</td><td class="r">${spct(r.five.roi)}</td></tr>`;
  last=r;draw();outreach(r);
}
let last=null;
$('ack').addEventListener('click',()=>{ack=true;refresh()});

/* chart */
const svg=$('chart');
function draw(){if(!last)return;const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  const ys=last.yrs,pl=W<520?54:72,pr=W<520?44:64,pt=20,pb=36,iw=W-pl-pr,ih=H-pt-pb;
  const mx=Math.max(1,...ys.map(y=>Math.abs(y.net))),mn=Math.min(0,...ys.map(y=>y.net)),ma=Math.max(1,...ys.map(y=>y.ac));
  const Y=v=>pt+ih*(1-(v-mn)/(mx-mn||1)),X=i=>pl+iw*(i+.5)/5,bw=Math.min(64,iw/5*.5);
  let g=`<defs><linearGradient id="bg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFB061"/><stop offset=".5" stop-color="#FF6A00"/><stop offset="1" stop-color="#D94E00"/></linearGradient></defs>`;
  [mn,(mn+mx)/2,mx].forEach(v=>{g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ECE7E0"/><text x="${pl-10}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="#8a857d">${money(v)}</text>`});
  g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="#b9b2a7"/>`;
  ys.forEach((y,i)=>{const y0=Y(0),y1=Y(y.net);g+=`<rect x="${X(i)-bw/2}" y="${Math.min(y0,y1)}" width="${bw}" height="${Math.max(1,Math.abs(y1-y0))}" rx="6" fill="${y.net<0?'#C2410C':'url(#bg)'}"/><text x="${X(i)}" y="${H-12}" text-anchor="middle" font-size="13" fill="#5C5852">Year ${y.y}</text>`});
  const Ya=v=>pt+ih*(1-v/ma);
  g+=`<polyline fill="none" stroke="#0B0B0D" stroke-width="3" stroke-linejoin="round" points="${ys.map((y,i)=>X(i)+','+Ya(y.ac)).join(' ')}"/>`+ys.map((y,i)=>`<circle cx="${X(i)}" cy="${Ya(y.ac)}" r="5" fill="#0B0B0D" stroke="#fff" stroke-width="2"/>`).join('');
  g+=`<text x="${W-pr+8}" y="${Ya(ma)+4}" font-size="12" fill="#8a857d">${num(ma)}</text><text x="${W-pr+8}" y="${Ya(0)+4}" font-size="12" fill="#8a857d">0</text>`;
  svg.innerHTML=g}
const ro=new ResizeObserver(draw);ro.observe(svg);

/* outreach */
function outreach(r){if(s.mode!=='outreach')return;
  const top=sensitivity(s).slice(0,3);
  $('sens').innerHTML=top.map((t,i)=>`<div class="lines" style="margin-top:${i?10:0}px"><div><span><b style="color:var(--o)">${i+1}.</b> ${t.label}</span><b>${money(Math.abs(t.delta))} swing per −20%</b></div></div>`).join('');
  const lo=JSON.parse(JSON.stringify(s));lo.enroll=20;lo.active=40;const rl=compute(lo);
  const a=Math.min(rl.P,r.P),b=Math.max(rl.P,r.P),range=a===b?money(a):`${money(a)}–${money(b)}`,br=s.brand||'your company';
  $('email').textContent=`Subject: ${br}: a preliminary loyalty ROI model\n\nHi {First},\n\nI built a preliminary loyalty ROI model for ${br} from public numbers. It points to roughly ${range} a year in incremental gross profit, but three inputs could change that a lot: ${top.map(t=>t.label.toLowerCase()).join(', ')}.\n\nWould you be open to 10 minutes to correct them? Here's the model: ${shareURL()}\n\nScott`;
  $('li').textContent=`{First}, I modeled ${br}'s loyalty economics from public numbers: roughly ${range} a year in incremental gross profit. Three inputs could swing it a lot. Would you correct them with me? ${shareURL()}`;
}
Q('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText($(b.dataset.copy).textContent);b.textContent='Copied'}catch(e){b.textContent='Select and copy the text above'}}));

/* share + pdf */
function shareURL(){const u=location.origin==='null'||location.protocol==='file:'?'https://roimodeling.com/calculator.html':location.origin+location.pathname;return u+'#s='+btoa(unescape(encodeURIComponent(JSON.stringify(s))))}
$('share').addEventListener('click',async()=>{const u=shareURL();try{await navigator.clipboard.writeText(u);$('share').textContent='Link copied'}catch(e){location.hash=u.split('#')[1];$('share').textContent='Link is in the address bar'}});
function printReport(){const r=compute(s);
  $('report').innerHTML=`<div style="background:#0B0B0D;color:#fff;padding:18px 22px;border-radius:10px;-webkit-print-color-adjust:exact;print-color-adjust:exact;display:flex;justify-content:space-between;align-items:center"><img src="assets/logo-dark.svg" style="height:26px"><span>Executive ROI Analysis</span></div>
  <h1 style="margin:18px 0 4px">${esc(s.brand||'Loyalty program')}: loyalty ROI</h1><p>${esc(compute(s)&&$('report')?document.querySelector('[data-o=ladderline]').textContent:'')}</p>
  <div class="kpis" style="display:grid;gap:8px">${[['Net value created',money(r.net)],['ROI',spct(r.roi)],['Payback',isFinite(r.payback)?r.payback.toFixed(1)+' mo':'Not reached'],['Verdict',r.verdict]].map(([a,b])=>`<div class="kpi" style="background:#0B0B0D;color:#fff;border-radius:10px"><small>${a}</small><b style="color:#FF6A00">${b}</b></div>`).join('')}</div>
  <h2>Inputs</h2><table><tbody>${r.chans.map(c=>`<tr><td>${c.name}</td><td class="r">${money(c.rev)} revenue · $${c.aov} AOV · ${c.pf}/yr · ${c.gm}% margin</td></tr>`).join('')}
  <tr><td>Enrollment / active</td><td class="r">${s.enroll}% / ${s.active}%</td></tr><tr><td>AOV lift / frequency lift</td><td class="r">${spct(s.la)} / ${spct(s.lf)}</td></tr></tbody></table>
  <h2>Year-1 investment</h2><table><tbody>${$('inv').innerHTML}</tbody></table>
  <h2>Five-year outlook</h2><table><thead><tr><th>Year</th><th class="r">Enrolled</th><th class="r">Active</th><th class="r">Incr. revenue</th><th class="r">Gross profit</th><th class="r">Costs</th><th class="r">Net</th><th class="r">ROI</th></tr></thead><tbody>${$('yrs').innerHTML}</tbody></table>
  <p style="margin-top:16px;font-size:10px;color:#555">Method: customers = revenue ÷ (AOV × frequency); lift applies to active members only; incremental revenue × gross margin = gross profit; ROI = (gross profit − full year-1 cost) ÷ year-1 cost. Illustrative estimate, not a guarantee of results. ROI Modeling · A Prestige Web Experts company · roimodeling.com</p>`;
  setTimeout(()=>window.print(),150)}
$('pdf').addEventListener('click',printReport);$('pdf2').addEventListener('click',printReport);
$('yr').textContent=new Date().getFullYear();

renderCh();renderRungs();renderTabs();refresh();
}
