/* Geometric liquid system (vanilla SVG + Web Animations, no dependencies). Load AFTER app.js.
   1) Page flood: 3 layered liquid bands (lime, emerald, dollar green) sweep the screen from the tapped tab
      and drain away; the page swaps while fully covered. 2) Nav pill that stretches and merges between tabs.
   3) Content morph-in (droplet -> card) for segment/tab changes and page entry. 4) Tap ripple. 5) Ambient blobs (CSS).
   It only wraps the global page(); app logic, API, and data are untouched. */
(()=>{
const H=document.documentElement,mq=matchMedia('(prefers-reduced-motion: reduce)'),NAV=document.querySelector('.nav'),
lite=(navigator.hardwareConcurrency||4)<=2||(navigator.deviceMemory||4)<=2,
N=lite?24:40,D=lite?620:820,T=150,LG=[0,13,27],SW=138,P0=-6,P1=T+LG[2]+103,
get=()=>{try{return localStorage.getItem('pf_lq')}catch(e){return null}};
let on=get()=='on'||(get()!='off'&&!mq.matches),busy=false,swapped=false,target=null,raf=0;
const ease=t=>.5-.5*Math.cos(Math.PI*t),vert=()=>innerWidth<1000,
ov=document.createElement('div');ov.className='lq-ov';
ov.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="c1"/><path class="c2"/><path class="c3"/><circle/><circle/><circle/></svg>';
document.body.appendChild(ov);
const ps=ov.querySelectorAll('path'),cs=ov.querySelectorAll('circle'),xy=(u,v,vt)=>vt?[u,100-v]:[v,u],fx=a=>a.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
function draw(P,tm,o,vt){
 LG.forEach((lg,k)=>{let f=P-lg,b=f-T,ph=tm*.004+k*1.3,fr=[],bk=[];
  for(let i=0;i<=N;i++){let u=i/N*100,w=Math.sin(u*.085+ph)*4.5+Math.sin(u*.23-ph*1.6)*2.2,g=k?0:Math.exp(-(((u-o)/16)**2))*10*(f<70?1:.4);
   fr.push(xy(u,f+w+g,vt));bk.push(xy(u,b+Math.sin(u*.12+ph*1.4)*5,vt))}
  ps[k].setAttribute('d','M'+fx(fr.concat(bk.reverse()))+'Z')});
 cs.forEach((c,j)=>{let f=P+4+j*7,u=o+(j-1)*18+Math.sin(tm*.006+j*2)*6,p=xy(u,f,vt);
  c.setAttribute('cx',p[0].toFixed(1));c.setAttribute('cy',p[1].toFixed(1));c.setAttribute('r',(f>0&&f<100?Math.max(0,3.4-j*.8):0).toFixed(1))})}
function flood(fn,o,intro){
 cancelAnimationFrame(raf);busy=true;swapped=false;ov.style.display='block';let t0=0,vt=vert(),a=intro?SW:P0;
 (function step(ts){if(!t0)t0=ts;let t=Math.min(1,(ts-t0)/D),P=a+(P1-a)*ease(t);draw(P,ts,o,vt);
  if(!swapped&&P>=SW){swapped=true;fn&&fn()}
  if(t<1)raf=requestAnimationFrame(step);else{busy=false;ov.style.display='none'}})(performance.now())}
/* ---- nav pill ---- */
const pill=document.createElement('i');pill.className='lq-pill';NAV.appendChild(pill);let cur=null;
const rc=b=>({l:b.offsetLeft,t:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight}),css=(r,br)=>({left:r.l+'px',top:r.t+'px',width:r.w+'px',height:r.h+'px',borderRadius:br}),
btnOf=id=>NAV.querySelector('button[data-id="'+id+'"]');
function place(b,anim){if(!b||!b.offsetWidth)return;let n=rc(b),fin=css(n,'22px');
 if(anim&&cur&&pill.animate){let u={l:Math.min(cur.l,n.l),t:Math.min(cur.t,n.t)};u.w=Math.max(cur.l+cur.w,n.l+n.w)-u.l;u.h=Math.max(cur.t+cur.h,n.t+n.h)-u.t;
  pill.animate([css(cur,'22px'),Object.assign(css(u,'40% / 50%'),{offset:.45}),fin],{duration:520,easing:'cubic-bezier(.4,0,.2,1)'})}
 Object.assign(pill.style,fin);cur=n}
/* ---- content morph-in + ripple ---- */
function morphIn(root,delay){if(!on||!root||!root.animate)return;
 let els=(root.classList.contains('page')?[...root.children]:[...root.children]).filter(e=>e.offsetParent&&!e.matches('.phead,.seg,.lq-pill')).slice(0,8);
 els.forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(18px) scale(.94,.86)',borderRadius:'48% 52% 44% 56% / 56% 44% 52% 48%'}],{duration:640,delay:(delay||0)+i*50,easing:'cubic-bezier(.2,.9,.3,1.12)',fill:'backwards'}))}
function ripple(x,y){if(!on||!document.body.animate)return;let r=document.createElement('div');r.className='lq-rip';r.style.left=x+'px';r.style.top=y+'px';document.body.appendChild(r);
 r.animate([{transform:'scale(.2)',opacity:.32,borderRadius:'50%'},{transform:'scale(3.6,3)',opacity:.16,borderRadius:'42% 58% 55% 45%',offset:.5},{transform:'scale(6,5)',opacity:0,borderRadius:'58% 42% 40% 60%'}],{duration:560,easing:'ease-out'}).onfinish=()=>r.remove()}
/* ---- page() wrapper ---- */
const orig=window.page;
window.page=function(id){
 let from=document.querySelector('.page.active'),b=btnOf(id);
 if(!on||!from||from.id===id){orig(id);if(b)place(b,false);return}
 NAV.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));place(b,true);
 target=id;if(busy&&swapped){orig(id);morphIn(document.getElementById(id),60);return}
 if(busy)return;
 let r=b?b.getBoundingClientRect():null,o=r?(vert()?(r.left+r.width/2)/innerWidth:(r.top+r.height/2)/innerHeight)*100:50;
 flood(()=>{orig(target);setTimeout(()=>morphIn(document.getElementById(target),40),90)},o)};
/* ---- delegated content transitions (run after the app's own handlers) ---- */
document.addEventListener('click',e=>{if(!on)return;let t=e.target.closest('.seg button,.tabs button,.hrs button,tr.pick,#moreBtn,#sMoreBtn');if(!t)return;
 if(t.matches('.seg button,.tabs button,.hrs button'))ripple(e.clientX,e.clientY);
 requestAnimationFrame(()=>{let seg=t.closest('.seg'),pg=t.closest('.page');
  if(t.id=='moreBtn')morphIn(document.getElementById('setMore'));
  else if(t.id=='sMoreBtn')morphIn(document.getElementById('sMore'));
  else if(seg&&seg.parentElement.classList.contains('page')||t.matches('tr.pick,#sTabs button')&&pg)morphIn(pg);
  else if(seg){let s=seg.nextElementSibling,l=[];while(s){l.push(s);s=s.nextElementSibling}
   l.filter(x=>x.offsetParent).slice(0,3).forEach((x,i)=>x.animate&&x.animate([{opacity:0,transform:'translateY(14px) scale(.96,.9)',borderRadius:'46% 54% 50% 50% / 54% 46% 54% 46%'}],{duration:560,delay:i*50,easing:'cubic-bezier(.2,.9,.3,1.12)',fill:'backwards'}))}})});
/* ---- on/off ---- */
function sync(){H.classList.toggle('lq-on',on);let a=document.getElementById('lqOn'),b=document.getElementById('lqOff');if(a)a.className='btn'+(on?'':' secondary');if(b)b.className='btn'+(on?' secondary':'')}
window.LQ={set(v){on=!!v;try{localStorage.setItem('pf_lq',on?'on':'off')}catch(e){}sync();place(NAV.querySelector('button.on'),false)},morphIn,ripple};
sync();addEventListener('resize',()=>place(NAV.querySelector('button.on'),false));
requestAnimationFrame(()=>{place(NAV.querySelector('button.on'),false);if(on&&!document.hidden){let b=NAV.querySelector('button.on'),r=b&&b.getBoundingClientRect();flood(null,r?(vert()?(r.left+r.width/2)/innerWidth:(r.top+r.height/2)/innerHeight)*100:50,true)}});
})();
