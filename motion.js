/* Fase 7 (Akun 7): saldo beranimasi + microinteraction. Dimuat setelah txedit.js. Tidak mengubah perhitungan: hanya MENAMPILKAN angka antara; teks akhir selalu = teks asli yang ditulis app (dipulihkan persis). */
(()=>{
const doc=document,H=doc.documentElement,EZ='cubic-bezier(.3,1.35,.4,1)',EO='cubic-bezier(.2,.9,.25,1)';
const reduce=()=>(doc.readyState==='complete'&&!H.classList.contains('lq-on'))||matchMedia('(prefers-reduced-motion:reduce)').matches;
const an=(e,k,o)=>e&&e.animate&&!reduce()?e.animate(k,Object.assign({duration:500,easing:EZ},o)):null;
const lite=(navigator.hardwareConcurrency||4)<=2;
const money=n=>typeof rp==='function'?rp(Math.abs(n)):'Rp '+Math.abs(n).toLocaleString('id-ID');
const fmtn=n=>(n<0?'−':'')+money(n);
const parse=t=>{const m=/^([−-]?)\s*Rp\s?([\d.]+)$/.exec(String(t).replace(/\u00a0/g,' ').trim());return m?(m[1]?-1:1)*(+m[2].replace(/\./g,'')):null};
/* ---------- saldo ---------- */
const ST=new Map(),IDS=['hBal','hM','hW','hE'];
const st=el=>{let s=ST.get(el);if(!s){s={shown:null,target:null,final:'',wrote:null,raf:0,pending:false,inView:false,tm:0};ST.set(el,s)}return s};
function write(el,t){st(el).wrote=t;el.textContent=t}
function change(el){const s=st(el),t=el.textContent;if(t===s.wrote)return;const n=parse(t);s.final=t;cancelAnimationFrame(s.raf);clearTimeout(s.tm);
 if(n===null){s.target=null;s.shown=null;return}
 s.target=n;if(s.shown===null){s.shown=n;return}if(s.shown===n){s.pending=false;return}s.pending=true;if(s.inView)trigger(el,0)}
function trigger(el,delay){const s=st(el);clearTimeout(s.tm);if(!s.pending)return;s.tm=setTimeout(()=>{if(doc.body.classList.contains('pop-open')||!el.getClientRects().length)return;play(el)},delay)}
function play(el){const s=st(el);if(!s.pending||s.target==null)return;s.pending=false;const from=s.shown,to=s.target,fin=s.final,d=to-from;
 if(!d){return}if(reduce()){write(el,fin);s.shown=to;return}
 const up=d>0,dur=Math.min(1600,Math.max(750,Math.log10(Math.abs(d)+1)*270)),t0=performance.now();
 el.classList.remove('mo-up','mo-dn');el.classList.add(up?'mo-up':'mo-dn');
 an(el,[{transform:'scale(1)'},{transform:`scale(1.07,.95) skewX(${up?-4:4}deg)`,offset:.22},{transform:'scale(.99,1.02)',offset:.6},{transform:'none'}],{duration:Math.min(dur,900)});
 chip(el,d);
 (function f(t){const u=Math.min(1,(t-t0)/dur),e=u>=1?1:1-Math.pow(2,-9*u),v=Math.round(from+d*e);
  if(u>=1){write(el,fin);s.shown=to;setTimeout(()=>el.classList.remove('mo-up','mo-dn'),1500);return}
  write(el,fmtn(v));s.shown=v;s.raf=requestAnimationFrame(f)})(t0)}
function chip(el,d){const p=el.parentNode,up=d>0;if(getComputedStyle(p).position==='static')p.style.position='relative';
 const c=doc.createElement('span');c.className='mo-delta '+(up?'up':'dn');c.textContent=(up?'+':'−')+money(d);p.appendChild(c);
 const a=an(c,[{opacity:0,transform:`translateY(${up?16:-16}px) scale(.5,.5)`},{opacity:1,transform:'translateY(0) scale(1.1,.92)',offset:.28},{opacity:1,transform:`translateY(${up?-4:4}px) scale(1)`,offset:.7},{opacity:0,transform:`translateY(${up?-26:26}px) scale(.9)`}],{duration:1700,easing:EO});a?a.onfinish=()=>c.remove():c.remove();
 const h=el.closest('.hero');if(h&&el.id==='hBal'&&!lite){const r=doc.createElement('i'),b=el.getBoundingClientRect(),hb=h.getBoundingClientRect(),s=Math.max(hb.width,hb.height);r.className='mo-ring';Object.assign(r.style,{width:s+'px',height:s+'px',left:b.left-hb.left+20-s/2+'px',top:b.top-hb.top+b.height/2-s/2+'px',background:up?'#bef264':'#fda4af'});h.appendChild(r);
  const x=an(r,[{transform:'scale(0)',opacity:.35},{transform:'scale(1)',opacity:0}],{duration:1100,easing:EO});x?x.onfinish=()=>r.remove():r.remove()}}
const io=new IntersectionObserver(es=>es.forEach(e=>{const s=st(e.target);s.inView=e.isIntersecting;if(e.isIntersecting&&s.pending)trigger(e.target,520);if(!e.isIntersecting&&s.raf){cancelAnimationFrame(s.raf);s.raf=0;if(s.target!=null){write(e.target,s.final);s.shown=s.target}}}),{threshold:.2});
const mo=new MutationObserver(ms=>ms.forEach(m=>{const el=m.target.nodeType===3?m.target.parentNode:m.target;if(ST.has(el))change(el)}));
IDS.forEach(i=>{const el=doc.getElementById(i);if(!el)return;const s=st(el),n=parse(el.textContent);s.shown=n;s.target=n;s.final=el.textContent;mo.observe(el,{childList:true,characterData:true,subtree:true});io.observe(el)});
/* setelah popup menutup: putar yang tertunda setelah page flood */
new MutationObserver(()=>{if(!doc.body.classList.contains('pop-open'))IDS.forEach(i=>{const el=doc.getElementById(i);el&&st(el).pending&&st(el).inView&&trigger(el,650)})}).observe(doc.body,{attributes:true,attributeFilter:['class']});
/* ---------- microinteraction ---------- */
const SEL='.btn,.seg button,.hrs button,.txl-b,.nav button,.txx-ed,.fb-acts button';
doc.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest(SEL);if(!b||b.disabled||reduce())return;b.classList.add('mo-r');const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2.4,x=e.clientX-r.left,y=e.clientY-r.top,d=doc.createElement('span');d.className='mo-rip';Object.assign(d.style,{width:s+'px',height:s+'px',left:x-s/2+'px',top:y-s/2+'px'});b.appendChild(d);
 const a=d.animate([{transform:'scale(0) rotate(0)',opacity:.3,borderRadius:'50%'},{transform:'scale(.7) rotate(40deg)',opacity:.18,offset:.5},{transform:'scale(1) rotate(80deg)',opacity:0}],{duration:640,easing:EO});a.onfinish=()=>d.remove()},{passive:true});
let navT=0;doc.addEventListener('click',e=>{const n=e.target.closest&&e.target.closest('.nav button,.seg button');if(!n)return;navT=performance.now();
 const i=n.querySelector('svg');i&&n.closest('.nav')&&an(i,[{transform:'none'},{transform:'translateY(-7px) scale(1.2,.85) rotate(-8deg)',offset:.35},{transform:'translateY(1px) scale(.94,1.08) rotate(4deg)',offset:.65},{transform:'none'}],{duration:560})},true);
doc.addEventListener('change',e=>{const t=e.target;if(t.tagName==='SELECT')an(t,[{transform:'none'},{transform:'scale(1.025,.96)'},{transform:'scale(.995,1.01)'},{transform:'none'}],{duration:420})},true);
doc.addEventListener('focusin',e=>{const t=e.target;if(t.matches&&t.matches('.field input,.field select')&&!t.closest('#f-expense'))an(t,[{transform:'scale(1)'},{transform:'scale(1.012,1.03)'},{transform:'none'}],{duration:380})});
/* kartu transaksi masuk bertahap setelah navigasi (tidak saat render ulang biasa) */
new MutationObserver(ms=>{if(lite||performance.now()-navT>1200)return;const rows=[];ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.matches&&n.matches('.order'))rows.push(n);else n.querySelectorAll&&n.querySelectorAll('.order').forEach(x=>rows.push(x))}));
 rows.slice(0,14).forEach((r,i)=>an(r,[{opacity:0,transform:'translateY(16px) scale(.95,.88)'},{opacity:1,transform:'translateY(-3px) scale(1.01,1.02)',offset:.65},{opacity:1,transform:'none'}],{duration:620,delay:i*40,easing:EZ,fill:'backwards'}))}).observe(doc.body,{childList:true,subtree:true});
window.MOTION={play:i=>{const el=doc.getElementById(i);el&&(st(el).pending=true,play(el))}};
})();
