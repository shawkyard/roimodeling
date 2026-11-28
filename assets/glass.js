/* Translucent orange glass, drawn with CSS 3D. box() puts a prism on an isometric stage. */
(function(){
function el(p,cls,css,html){const e=document.createElement('div');e.className=cls;e.style.cssText=css;if(html)e.innerHTML=html;p.appendChild(e);return e}
function box(p,x,y,w,d,h,z,a,html){z=z||0;a=a==null?1:a;
  el(p,'face top',`left:${x}px;top:${y}px;width:${w}px;height:${d}px;transform:translateZ(${z+h}px);opacity:${a}`,html);
  el(p,'face fr',`left:${x}px;top:${y+d}px;width:${w}px;height:${h}px;transform-origin:top;transform:translateZ(${z}px) rotateX(90deg);opacity:${a}`);
  el(p,'face rt',`left:${x+w}px;top:${y}px;width:${h}px;height:${d}px;transform-origin:left;transform:translateZ(${z}px) rotateY(-90deg);opacity:${a}`);
}
const S={
  ladder(p,s){s=s||1;for(let i=0;i<10;i++)box(p,(-200+i*40)*s,-80*s,34*s,160*s,(14+i*17)*s,0,.5+i*.05)},
  bars(p){[[60,.55],[130,.72],[220,.95]].forEach(([h,a],i)=>box(p,-150+i*110,-45,84,84,h,0,a))},
  layers(p){[[250,.5],[200,.6],[150,.72],[104,.85],[60,1]].forEach(([w,a],i)=>box(p,-w/2,-w/2,w,w,20,i*40,a))},
  browser(p){
    el(p,'plane','left:-230px;top:-170px;width:460px;height:340px;transform:translateZ(0)');
    const ui=`<div style="position:absolute;inset:14px;display:grid;grid-template-rows:14px 1fr auto;gap:10px">
      <div style="display:flex;gap:6px"><i style="width:9px;height:9px;border-radius:50%;background:#fff;opacity:.8"></i><i style="width:9px;height:9px;border-radius:50%;background:#fff;opacity:.5"></i><i style="width:9px;height:9px;border-radius:50%;background:#fff;opacity:.3"></i></div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">${['+260%','3.3 mo','GO'].map(v=>`<div style="background:rgba(255,255,255,.88);border-radius:8px;display:grid;place-items:center;font:700 22px Fraunces,serif;color:#D94E00">${v}</div>`).join('')}</div>
      <div style="display:grid;gap:8px">${[70,45,58].map(w=>`<div style="height:8px;border-radius:5px;background:rgba(255,255,255,.35)"><div style="width:${w}%;height:100%;border-radius:5px;background:#fff"></div></div>`).join('')}</div></div>`;
    box(p,-170,-115,340,230,12,40,.95,ui);
    box(p,150,80,60,60,46,40,1,'<div style="position:absolute;inset:0;display:grid;place-items:center;font:700 14px Hanken,sans-serif;color:#fff">LEAD</div>');
  },
  pages(p){
    for(let i=0;i<3;i++)box(p,-150+i*26,-110+i*20,230,160,8,i*34,.55+i*.18,i==2?'<div style="position:absolute;left:16px;top:14px;right:16px"><div style="font:700 26px Fraunces,serif;color:#fff">+ROI</div><div style="margin-top:12px;height:46px;background:linear-gradient(transparent 60%,rgba(255,255,255,.5) 61%,transparent 64%),linear-gradient(135deg,transparent 48%,#fff 49%,#fff 52%,transparent 53%)"></div></div>':'');
    box(p,90,40,70,70,70,0,1,'<div style="position:absolute;inset:0;display:grid;place-items:center"><div style="width:30px;height:16px;border-left:6px solid #fff;border-bottom:6px solid #fff;transform:rotate(-45deg) translateY(-4px)"></div></div>');
  },
  scatter(p){
    el(p,'plane','left:-220px;top:-220px;width:440px;height:440px;background-image:linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px);background-size:55px 55px');
    el(p,'','left:-220px;top:228px;width:440px;font:700 15px Hanken,sans-serif;color:#FF9433;letter-spacing:.04em','AOV →');
    el(p,'','left:236px;top:-220px;width:440px;font:700 15px Hanken,sans-serif;color:#FF9433;transform:rotate(90deg);transform-origin:left top','PURCHASE FREQUENCY →');
    const hs=[[0,0,14],[1,0,22],[2,0,18],[3,0,30],[4,0,26],[5,0,38],[0,1,20],[1,1,16],[2,1,34],[3,1,42],[4,1,50],[5,1,46],[0,2,12],[1,2,28],[2,2,38],[3,2,58],[4,2,74],[5,2,66],[0,3,24],[1,3,20],[2,3,46],[3,3,70],[4,3,96],[5,3,118],[0,4,18],[1,4,36],[2,4,52],[3,4,88],[4,4,132],[5,4,150],[0,5,30],[1,5,40],[2,5,64],[3,5,104],[4,5,156],[5,5,190]];
    hs.forEach(([c,r,h])=>box(p,-200+c*72,-200+r*72,32,32,h,0,h>90?1:.28+h/200));
  },
  book(p){
    const cover=`<div style="position:absolute;inset:0;padding:22px 20px;display:flex;flex-direction:column;background:linear-gradient(160deg,#1a1a1e,#0b0b0d);border-radius:4px;color:#fff">
      <div style="font:700 9px Hanken,sans-serif;letter-spacing:.14em;color:#FF6A00">THE EXECUTIVE FIELD MANUAL</div>
      <div style="font:700 40px/1 Fraunces,serif;margin-top:14px">Sell More<br>Loyalty</div>
      <div style="font:500 12px Hanken,sans-serif;opacity:.7;margin-top:10px">Pre-Scope. Prove Value. Close.</div>
      <div style="margin-top:auto;display:flex;align-items:flex-end;gap:0">${[0,1,2,3,4,5].map(i=>`<i style="width:18px;height:${8+i*8}px;border-top:4px solid #FF6A00;border-right:4px solid #FF6A00"></i>`).join('')}</div>
      <div style="font:700 11px Hanken,sans-serif;letter-spacing:.12em;margin-top:14px">SCOTT HAWKYARD</div></div>`;
    box(p,-110,-150,220,300,36,0,1,cover);
  }
};
window.Glass={box,S};
function init(){
  document.querySelectorAll('[data-glass]').forEach(st=>{const iso=st.querySelector('.iso');if(iso&&!iso.childElementCount)S[st.dataset.glass](iso)});
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12}):null;
  document.querySelectorAll('.rv').forEach(n=>io?io.observe(n):n.classList.add('in'));
  const nav=document.querySelector('.nav'),m=document.querySelector('.nav .menu');
  if(m)m.addEventListener('click',()=>nav.classList.toggle('open'));
  document.querySelectorAll('.nav .links a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
