/* Liquid popup engine (fase 4). Vanilla JS, tanpa dependensi. Dimuat SETELAH app.js dan liquid.js.
   Tidak mengubah app.js: hanya membungkus global page() dan render(), memindahkan kartu #f-expense ke dalam panel popup,
   dan menambah peluncur #txLaunch. Form, ID, dan handler submit asli tetap dipakai.
   Satu loop rAF menggerakkan: 3 lapisan cairan SVG (deep/emerald/lime), 3 tetesan, panel (transform + border-radius + clip-path),
   isi panel (stagger), scrim, dan bayangan. Setiap benda punya spring sendiri (kekakuan, redaman, jeda), jadi bergerak
   dengan momentum, overshoot, dan bisa dibalik di tengah jalan tanpa lompatan. */
(()=>{
const doc=document,H=doc.documentElement,$=i=>doc.getElementById(i),card=$('f-expense'),launch=$('txLaunch');
if(!card||!launch||typeof window.page!=='function'||typeof window.render!=='function'||typeof S==='undefined')return;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t,f1=v=>Math.round(v*10)/10;
let lite=(navigator.hardwareConcurrency||4)<=2||(navigator.deviceMemory||4)<=2;
/* Interpolasi kubik Hermite (Catmull-Rom) lewat titik kunci: kecepatan tetap kontinu di tiap titik, tanpa jeda mekanis. */
function kf(u,a){const n=a.length;if(u<=a[0][0])return a[0][1];if(u>=a[n-1][0])return a[n-1][1];let i=1;while(u>a[i][0])i++;
 const p=a[i-1],q=a[i],h=q[0]-p[0],t=(u-p[0])/h,m=j=>{const l=a[Math.max(0,j-1)],r=a[Math.min(n-1,j+1)];return(r[1]-l[1])/(r[0]-l[0])},t2=t*t,t3=t2*t;
 return(2*t3-3*t2+1)*p[1]+(t3-2*t2+t)*h*m(i-1)+(-2*t3+3*t2)*q[1]+(t3-t2)*h*m(i)}
/* ---------- DOM ---------- */
const pop=doc.createElement('div');pop.id='txPop';pop.className='pop';
pop.innerHTML='<div class="pop-scrim"></div><svg class="pop-liq" aria-hidden="true" preserveAspectRatio="none"><path class="c3"/><path class="c2"/><path class="c1"/><ellipse class="d1"/><ellipse class="d2"/><ellipse class="d3"/></svg><div class="pop-shadow"></div><div class="pop-stage"></div>';
doc.body.appendChild(pop);
const scrim=pop.querySelector('.pop-scrim'),svg=pop.querySelector('.pop-liq'),shadow=pop.querySelector('.pop-shadow'),stage=pop.querySelector('.pop-stage'),
 PA=[...svg.querySelectorAll('path')],DR=[...svg.querySelectorAll('ellipse')];
stage.appendChild(card);card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','Tambah transaksi');card.tabIndex=-1;
const xb=doc.createElement('button');xb.type='button';xb.className='pop-x';xb.setAttribute('aria-label','Tutup');xb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';card.insertBefore(xb,card.firstChild);
/* ---------- spring bodies: 0-2 layer cairan, 3 panel, 4-6 tetesan ---------- */
const OPEN=[[70,13,0],[85,13.5,70],[100,14,140],[120,14.5,230],[140,15,40],[140,15,110],[140,15,190]],   /* kekakuan, redaman (underdamped = overshoot), jeda ms */
      CLOSE=[[70,17,200],[85,18,130],[100,19,70],[130,22,0],[110,19,0],[110,19,40],[110,19,80]];        /* menutup: panel dulu, deep terakhir, lebih teredam */
const B=OPEN.map(()=>({x:0,v:0,k:1,c:1,g:0,s:0}));
let state='closed',dir=1,raf=0,last=0,prevTs=0,fc=0,slow=0,R={cx:0,cy:0,w:0,h:0,vw:0,vh:0},pending=null,lastFocus=null,items=[];
const lqOn=()=>H.classList.contains('lq-on');
function setTarget(g){const tbl=g?OPEN:CLOSE,t0=performance.now();dir=g?1:-1;
 B.forEach((b,i)=>{const[k,c,d]=tbl[i],mv=Math.abs(b.v)>.05||(b.x>.02&&b.x<.98);b.k=k;b.c=c;b.g=g;b.s=t0+(mv?d*.3:d)});
 if(!raf){last=prevTs=performance.now();raf=requestAnimationFrame(frame)}}
function integrate(dt,ts){const n=Math.ceil(dt*120),h=dt/n;
 B.forEach(b=>{if(ts<b.s)return;for(let i=0;i<n;i++){b.v+=(-b.k*(b.x-b.g)-b.c*b.v)*h;b.x+=b.v*h}if(b.x<-.06){b.x=-.06;b.v=Math.max(0,b.v)}})}
const settled=ts=>B.every(b=>ts>=b.s&&Math.abs(b.x-b.g)<.002&&Math.abs(b.v)<.03);
/* ---------- geometri ---------- */
function measure(){card.style.transform='none';card.style.clipPath='none';card.style.borderRadius='';
 const r=card.getBoundingClientRect(),vw=pop.clientWidth,vh=pop.clientHeight;
 R={cx:r.left+r.width/2,cy:r.top+r.height/2,w:r.width,h:r.height,vw,vh};
 svg.setAttribute('viewBox','0 0 '+vw+' '+vh);
 shadow.style.left=r.left+'px';shadow.style.top=r.top+'px';shadow.style.width=r.width+'px';shadow.style.height=r.height+'px';
 card.style.transform='';card.style.clipPath=''}
/* blob = superellipse berpoin banyak + taper (tetesan) + skew + riak radial, dihaluskan Catmull-Rom -> Bezier */
const SP=[{rx:.62,ry:20,m:22,tilt:-9,lean:.22,ph:0,cx:-.06},{rx:.56,ry:27,m:14,tilt:7,lean:-.18,ph:1.7,cx:.04},{rx:.5,ry:34,m:7,tilt:-5,lean:.12,ph:3.4,cx:-.02}];
function pathOf(cx,cy,rx,ry,rot,n,tp,sk,wob,ph,np){const pts=[],e=2/n,co=Math.cos(rot),si=Math.sin(rot);
 for(let k=0;k<np;k++){const a=k/np*6.2832,c=Math.cos(a),s=Math.sin(a);let x=Math.sign(c)*Math.pow(Math.abs(c),e)*rx,y=Math.sign(s)*Math.pow(Math.abs(s),e)*ry;
  x*=1+tp*(y/ry);x+=sk*y;const w=1+wob*(Math.sin(3*a+ph)+.6*Math.sin(5*a-ph*1.3));x*=w;y*=w;pts.push([cx+x*co-y*si,cy+x*si+y*co])}
 let d='M'+f1(pts[0][0])+' '+f1(pts[0][1]);
 for(let k=0;k<np;k++){const p0=pts[(k-1+np)%np],p1=pts[k],p2=pts[(k+1)%np],p3=pts[(k+2)%np];
  d+='C'+f1(p1[0]+(p2[0]-p0[0])/6)+' '+f1(p1[1]+(p2[1]-p0[1])/6)+' '+f1(p2[0]-(p3[0]-p1[0])/6)+' '+f1(p2[1]-(p3[1]-p1[1])/6)+' '+f1(p2[0])+' '+f1(p2[1])}
 return d+'Z'}
function blob(i,t){const b=B[i],s=SP[i],u=b.x,uc=clamp(u,0,1),{cx,cy,w,h,vw,vh}=R,rrx=w/2,rry=h/2;
 let rx=kf(uc,[[0,vw*s.rx],[.32,rrx*(.5+.05*i)],[.68,rrx*.92+s.m*.5],[1,rrx+s.m]]),         /* genangan lebar -> kolom sempit -> melebar jadi panel */
     ry=kf(uc,[[0,s.ry],[.32,rry*(.55+.05*i)],[.62,rry*1.1+s.m],[1,rry+s.m]]),               /* tipis -> meregang tinggi -> menyatu */
     py=kf(uc,[[0,vh+s.ry*1.08],[.32,cy+(vh-cy)*.55],[.68,cy+(vh-cy)*.08],[1,cy]]),
     px=cx+vw*s.cx*(1-uc);
 if(u>1){ry+=(u-1)*rry*.9;py-=(u-1)*rry*.5;rx-=(u-1)*rrx*.2}
 const st=clamp(1+.055*b.v,.8,1.3);ry*=st;rx/=Math.sqrt(st);                                   /* regang searah kecepatan, volume dijaga */
 const sn=Math.sin(Math.PI*uc);
 return pathOf(px,py,rx,ry,dir*s.tilt*sn*Math.PI/180,kf(uc,[[0,2],[.35,2.4],[.7,3.6],[1,6]]),.38*Math.pow(sn,1.3),s.lean*sn,(.05+.025*i)*sn,s.ph+t*5.2,lite?24:40)}
const BH=[55,40,35,60],BV=[45,60,40,50];
function paint(ts){const t=ts/1000,{cx,cy,w,h,vw,vh}=R,pb=B[3],u=pb.x,uc=clamp(u,0,1),lop=1-sm(clamp((u-.5)/.45,0,1));
 for(let i=0;i<3;i++){const b=B[i],hide=lop<.01||(b.g===0&&b.x<.003);PA[i].style.display=hide?'none':'';if(!hide){PA[i].setAttribute('d',blob(i,t));PA[i].setAttribute('opacity',lop.toFixed(2))}}
 for(let j=0;j<3;j++){const b=B[4+j],x=clamp(b.x,0,1),r=lite?0:(7+3*j)*Math.pow(Math.sin(Math.PI*x),.55),e=DR[j];
  if(r<.5){e.style.display='none';continue}e.style.display='';
  const sx=[.3,.55,.74][j]*vw,tx=cx+(j-1)*w*.25,ty=cy-h*.25+j*h*.12,st=clamp(1+.1*Math.abs(b.v),1,1.8);
  e.setAttribute('cx',f1(lerp(sx,tx,x)+Math.sin(x*Math.PI*1.6+j*2)*w*.07*(1-x)));e.setAttribute('cy',f1(lerp(vh+16,ty,x)-Math.sin(Math.PI*x)*vh*.07));
  e.setAttribute('rx',f1(r/Math.sqrt(st)));e.setAttribute('ry',f1(r*st))}
 /* panel: translasi dari bawah + rotasi + skala tak seragam, border-radius organik, clip-path menyingkap dari bawah */
 const ty0=vh-cy+Math.min(120,h*.25),sn=Math.sin(Math.PI*uc),v=pb.v,ov=Math.max(0,u-1),
  sx=kf(uc,[[0,.34],[.35,.6],[.7,.98],[1,1]])*(1+.3*ov)*(1-clamp(.02*v,-.1,.1)),
  sy=kf(uc,[[0,.1],[.35,.74],[.7,1.07],[1,1]])*(1-.6*ov)*(1+clamp(.045*v,-.2,.2)),
  e=sm(uc),fh=28/w*100,fv=28/h*100,q=sm(clamp((uc-.04)/.82,0,1));
 card.style.transform='translate3d(0,'+f1(ty0*(1-u))+'px,0) rotate('+(dir*-5*sn+clamp(.7*v,-2,2)).toFixed(2)+'deg) scale('+sx.toFixed(4)+','+sy.toFixed(4)+')';
 card.style.borderRadius=BH.map(p=>f1(lerp(p+4*Math.sin(t*3+p),fh,e))+'%').join(' ')+' / '+BV.map(p=>f1(lerp(p+4*Math.sin(t*2.6+p),fv,e))+'%').join(' ');
 card.style.clipPath=(q>=.999||lite)?'none':'inset('+f1((1-q)*58)+'% '+f1((1-q)*16)+'% 0% '+f1((1-q)*30)+'% round '+f1(lerp(80,26,q))+'px)';
 card.style.pointerEvents=(B[3].g===1&&u>.85)?'':'none';
 items.forEach((el,j)=>{const k=clamp((u-(.5+.05*j))/.22,0,1);el.style.opacity=k>=1?'':k.toFixed(2);el.style.transform=k>=1?'':'translateY('+f1((1-k)*14)+'px)'});
 scrim.style.opacity=clamp(B[0].x*.6+u*.4,0,1).toFixed(3);shadow.style.opacity=sm(clamp((u-.4)/.5,0,1)).toFixed(3)}
function frame(ts){raf=0;const raw=ts-prevTs;prevTs=ts;const dt=clamp((ts-last)/1000,.001,.034);last=ts;
 if(!lite&&++fc<=40&&raw>26&&++slow>14)lite=true;                                              /* penjaga fps: perangkat lemah otomatis memakai mode ringan */
 integrate(dt,ts);paint(ts);
 if(pending&&B[3].g===0&&B[3].x<.22){const id=pending;pending=null;basePage(id)}               /* serah-terima: flood halaman mulai saat cairan popup masih mengalir turun */
 if(settled(ts)){B.forEach(b=>{b.x=b.g;b.v=0});paint(ts);finish()}else raf=requestAnimationFrame(frame)}
/* ---------- buka / tutup ---------- */
function clearInline(){['transform','borderRadius','clipPath','pointerEvents'].forEach(p=>card.style[p]='');[xb,...items].forEach(el=>{el.style.opacity='';el.style.transform=''})}
function finish(){if(B[3].g===1){state='open';clearInline();pop.classList.add('rest');scrim.style.opacity='1';card.focus({preventScroll:true})}
 else{state='closed';clearInline();pop.classList.remove('on','rest');doc.body.classList.remove('pop-open');inertMain(false);if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}
  if(pending){const id=pending;pending=null;basePage(id)}}}
function inertMain(v){doc.querySelectorAll('.main,.nav').forEach(e=>v?e.setAttribute('inert',''):e.removeAttribute('inert'))}
function collect(){const fm=[...card.querySelectorAll('.txf')].find(x=>x.style.display!=='none');items=[card.querySelector('h3'),card.querySelector('.seg'),...(fm?[...fm.children]:[])].filter(Boolean)}
function openPop(){if(state==='open'||state==='opening')return;
 if(state==='closing'){state='opening';setTarget(1);return}
 card.style.display='';card.scrollTop=0;pop.classList.remove('rest');pop.classList.add('on');doc.body.classList.add('pop-open');inertMain(true);
 if(!lqOn()||!card.animate){measure();pop.classList.add('rest');scrim.style.opacity='1';state='open';card.animate&&card.animate([{opacity:0},{opacity:1}],{duration:160});card.focus({preventScroll:true});return}
 measure();collect();B.forEach(b=>{b.x=0;b.v=0});state='opening';paint(performance.now());setTarget(1)}
function closePop(){if(state==='closed'||state==='closing')return;
 if(!lqOn()||!card.animate){state='closed';pop.classList.remove('on','rest');doc.body.classList.remove('pop-open');inertMain(false);if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}if(pending){const id=pending;pending=null;basePage(id)}return}
 if(state==='open'){measure();collect();pop.classList.remove('rest');B.forEach(b=>{b.x=1;b.v=0})}
 state='closing';scrim.style.opacity=scrim.style.opacity||'1';setTarget(0)}
/* ---------- integrasi (app.js tidak diubah) ---------- */
const basePage=window.page,baseRender=window.render;
window.page=function(id){if(state!=='closed'){pending=id;if(state!=='closing')closePop();return}return basePage.apply(this,arguments)};
function sync(){launch.style.display=S.add==='expense'?'':'none'}
window.render=function(){const r=baseRender.apply(this,arguments);sync();return r};sync();
launch.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(!b)return;lastFocus=b;S.tx=b.dataset.open;window.render();openPop()});
xb.addEventListener('click',closePop);scrim.addEventListener('click',closePop);
doc.addEventListener('keydown',e=>{if(state==='closed')return;if(e.key==='Escape'){e.preventDefault();closePop();return}
 if(e.key==='Tab'&&state==='open'){const l=[...card.querySelectorAll('button,input,select')].filter(x=>x.offsetParent&&!x.disabled);if(!l.length)return;const a=l[0],z=l[l.length-1];
  if(e.shiftKey&&(doc.activeElement===a||doc.activeElement===card)){e.preventDefault();z.focus()}else if(!e.shiftKey&&doc.activeElement===z){e.preventDefault();a.focus()}}});
/* ganti Pemasukan/Pengeluaran/Transfer di dalam panel: tinggi panel ikut mengalir (FLIP) */
doc.addEventListener('click',e=>{if(state!=='open')return;const b=e.target.closest('#f-expense .seg button');if(!b)return;const h0=card.offsetHeight;
 requestAnimationFrame(()=>{const h1=card.offsetHeight;if(Math.abs(h1-h0)<2||!card.animate)return;
  const o={duration:540,easing:'cubic-bezier(.3,1.25,.4,1)'};card.animate([{height:h0+'px',overflow:'hidden'},{height:h1+'px',overflow:'hidden'}],o);
  const r=card.getBoundingClientRect();shadow.animate([{height:h0+'px',top:(r.top+(h1-h0)/2)+'px'},{height:h1+'px',top:r.top+'px'}],o);shadow.style.height=h1+'px';shadow.style.top=r.top+'px';R.h=h1;R.cy=r.top+h1/2})},true);
let rz=0;addEventListener('resize',()=>{if(state!=='open'||rz)return;rz=requestAnimationFrame(()=>{rz=0;measure()})});
doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&raf)B.forEach(b=>{b.x=b.g;b.v=0})});
window.TXPOP={open:openPop,close:closePop,get state(){return state}};
})();
