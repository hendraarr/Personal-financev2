/* Fase 5 (Akun 5): Add & Edit transaksi. Dimuat SETELAH popup.js. Tidak mengubah app.js/popup.js/API/data.
   Memakai global app: S, D, Q, saveQ, render, flush, page, today, rp. Edit = simpan baru lewat handler asli lalu hapus entri lama. */
(()=>{
const doc=document,$=i=>doc.getElementById(i),card=$('f-expense');
if(!card||!window.TXPOP||typeof S==='undefined')return;
const EZ='cubic-bezier(.3,1.35,.4,1)',EO='cubic-bezier(.2,.9,.25,1)',H=doc.documentElement;
const reduce=()=>!H.classList.contains('lq-on')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const an=(el,k,o)=>el&&el.animate&&!reduce()?el.animate(k,Object.assign({duration:500,easing:EZ},o)):null;
const money=n=>typeof rp==='function'?rp(n):'Rp '+Number(n).toLocaleString('id-ID');
let EDIT=null,lifted=null,lastAmt=0,busy=false;
/* identitas warna per jenis */
const bR=window.render;window.render=function(){const r=bR.apply(this,arguments);H.dataset.tx=S.tx||'income';return r};H.dataset.tx=S.tx||'income';
/* ripple */
function rip(el,e){if(reduce())return;const r=el.getBoundingClientRect(),s=Math.max(r.width,r.height)*2.2,x=(e?e.clientX-r.left:r.width-24),y=(e?e.clientY-r.top:r.height/2);
 const d=doc.createElement('span');d.className='txx-rip';Object.assign(d.style,{width:s+'px',height:s+'px',left:x-s/2+'px',top:y-s/2+'px'});el.appendChild(d);
 d.animate([{transform:'scale(0)',opacity:.4},{transform:'scale(1)',opacity:0}],{duration:620,easing:EO}).onfinish=()=>d.remove()}
/* nominal: pratinjau + denyut */
function amount(inp){const w=inp.closest('.amtw'),pv=doc.createElement('div');pv.className='txx-prev';pv.setAttribute('aria-hidden','true');w.after(pv);
 const upd=(pulse)=>{const n=+inp.value||0,t=n?money(n):'';if(pv.textContent===t)return;pv.textContent=t;if(pulse){an(w,[{transform:'scale(1)'},{transform:'scale(1.03,.975)'},{transform:'scale(.995,1.01)'},{transform:'scale(1)'}],{duration:340});an(pv,[{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280,easing:EO});rip(w)}};
 inp.addEventListener('input',()=>upd(true));inp._upd=upd}
['iAmt','eAmt'].forEach(i=>$(i)&&amount($(i)));
/* chip dengan pil cairan yang meregang antar pilihan */
const boxes=[];
function chipify(sel){if(!sel)return;const fld=sel.closest('.field'),box=doc.createElement('div'),pill=doc.createElement('i');box.className='txx-chips';pill.className='txx-pill';fld.appendChild(box);boxes.push(box);
 function mark(anim){const bs=[...box.querySelectorAll('button')];let on=null;bs.forEach(b=>{const s=b.dataset.v===sel.value;b.classList.toggle('on',s);if(s)on=b});
  if(!on||!on.offsetWidth){pill.style.opacity=0;return}
  const n={x:on.offsetLeft,y:on.offsetTop,w:on.offsetWidth,h:on.offsetHeight},p=pill._r;
  Object.assign(pill.style,{opacity:1,width:n.w+'px',height:n.h+'px',transform:`translate(${n.x}px,${n.y}px)`});
  if(anim&&p)an(pill,[{width:p.w+'px',height:p.h+'px',transform:`translate(${p.x}px,${p.y}px)`},{width:(p.w+n.w)/2+'px',height:Math.min(p.h,n.h)*.78+'px',transform:`translate(${(p.x+n.x)/2}px,${(p.y+n.y)/2+4}px) skewX(-8deg)`,offset:.45},{width:n.w+'px',height:n.h+'px',transform:`translate(${n.x}px,${n.y}px)`}],{duration:560});
  pill._r=n;an(on,[{transform:'scale(1)'},{transform:'scale(.9,1.12)'},{transform:'scale(1.06,.96)'},{transform:'scale(1)'}],{duration:480})}
 function build(){box.textContent='';box.appendChild(pill);[...sel.options].forEach(o=>{if(!o.value)return;const b=doc.createElement('button');b.type='button';b.textContent=o.text;b.dataset.v=o.value;box.appendChild(b)});mark(false)}
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sel.value=b.dataset.v;sel.dispatchEvent(new Event('change',{bubbles:true}));rip(b,e);mark(true)});
 sel.addEventListener('change',()=>mark(true));new MutationObserver(build).observe(sel,{childList:true});build();box._mark=mark}
['iWal','eWal','eCat'].forEach(i=>chipify($(i)));
const markAll=()=>boxes.forEach(b=>b._mark(false));
/* validasi gagal: getar */
const al0=window.alert;window.alert=function(m){const r=al0.apply(this,arguments);if(TXPOP.state==='open'&&/Isi nominal|Pilih dompet/.test(m)){an(card,[{translate:'0'},{translate:'-9px'},{translate:'8px'},{translate:'-5px'},{translate:'3px'},{translate:'0'}],{duration:420,easing:'ease-out'});const w=card.querySelector('.txf:not([style*="none"]) .amtw');w&&an(w,[{boxShadow:'0 0 0 0 #e0434f00'},{boxShadow:'0 0 0 6px #e0434f55'},{boxShadow:'0 0 0 0 #e0434f00'}],{duration:600})}return r};
/* feedback kirim: cincin cairan + centang tergambar + nominal, lalu popup menutup lewat alur asli */
['formI','formE','formT'].forEach(i=>$(i)&&$(i).addEventListener('submit',()=>{const a=$(i).querySelector('.num');lastAmt=+((a&&a.value)||0)},true));
function burst(cb){if(reduce()){cb();return}const o=doc.createElement('div');o.className='txx-ok';const out=S.tx==='expense';
 o.innerHTML='<svg viewBox="0 0 100 100"><circle class="ring" cx="50" cy="50" r="46"/><path class="mk" d="'+(out?'M50 28v38M34 52l16 16 16-16':'M30 52l14 14 28-30')+'"/></svg><b>'+(S.tx==='transfer'?'':out?'−':'+')+money(lastAmt)+'</b>';
 card.appendChild(o);o.animate([{opacity:0},{opacity:1}],{duration:180});
 o.querySelector('.ring').animate([{transform:'scale(0)',transformOrigin:'50px 50px'},{transform:'scale(1.14)',transformOrigin:'50px 50px',offset:.6},{transform:'scale(1)',transformOrigin:'50px 50px'}],{duration:520,easing:EO});
 an(o.querySelector('b'),[{opacity:0,transform:'translateY(16px) scale(.8)'},{opacity:1,transform:'none'}],{duration:480,delay:260});
 requestAnimationFrame(()=>o.classList.add('go'));setTimeout(()=>{cb();setTimeout(()=>o.remove(),700)},760)}
function silentDel(t,id){let qi=Q.findIndex(o=>o.a=='add'&&o.row.id===id);D[t]=D[t].filter(x=>x.id!==id);if(qi>-1&&!(flushing&&qi==0))Q.splice(qi,1);else Q.push({a:'del',t,id});saveQ();render();flush()}
const bP=window.page;
window.page=function(id){if(id==='home'&&TXPOP.state==='open'&&!busy){busy=true;burst(()=>{busy=false;bP.call(window,id)});return}return bP.apply(this,arguments)};
/* Hapus entri lama tepat setelah entri baru masuk antrean (tombol sudah disabled = lolos validasi),
   supaya menutup popup saat jaringan lambat tidak menggandakan transaksi. */
[['formI','income'],['formE','expense']].forEach(([f,t])=>$(f).addEventListener('submit',()=>{const b=$(f).querySelector('button:not([type=button])');if(EDIT&&EDIT.t===t&&b.disabled){const e=EDIT;EDIT=null;silentDel(e.t,e.id)}}));
/* ---------- edit ---------- */
function inject(){doc.querySelectorAll('button[onclick^="delRow("]').forEach(b=>{if(b.dataset.ed)return;const m=/delRow\('(expense|income)','([^']+)'/.exec(b.getAttribute('onclick'));if(!m)return;b.dataset.ed=1;const e=doc.createElement('button');e.type='button';e.className='btn sm txx-ed';e.textContent='Edit';e.dataset.t=m[1];e.dataset.id=m[2];b.before(e)})}
let tk=0;new MutationObserver(()=>{if(!tk)tk=requestAnimationFrame(()=>{tk=0;inject()})}).observe(doc.body,{childList:true,subtree:true});inject();
function ghost(el,r){if(reduce())return;const g=el.cloneNode(true);g.classList.add('txx-ghost');Object.assign(g.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});doc.body.appendChild(g);
 const vw=innerWidth,tx=vw/2-(r.left+r.width/2),ty=innerHeight*.55-(r.top+r.height/2),sx=Math.min(1.6,Math.min(560,vw-28)/r.width);
 g.animate([{transform:'none',opacity:1,borderRadius:'16px'},{transform:`translate(${tx*.5}px,${ty*.35}px) scale(1.05,.93) rotate(-1.5deg)`,opacity:.95,offset:.42},{transform:`translate(${tx}px,${ty}px) scale(${sx},2.1)`,opacity:0,borderRadius:'28px'}],{duration:780,easing:EO}).onfinish=()=>g.remove()}
function countUp(inp,to){if(reduce()||!to){inp.value=to||'';inp._upd&&inp._upd(false);return}const t0=performance.now(),D0=800;inp.value='0';
 (function f(t){const u=Math.min(1,(t-t0)/D0),e=u>=1?1:1-Math.pow(2,-10*u);inp.value=Math.round(to*e);inp._upd&&inp._upd(false);if(u<1)requestAnimationFrame(f)})(t0)}
function startEdit(b){if(TXPOP.state!=='closed'||EDIT)return;const t=b.dataset.t,row=(D[t]||[]).find(x=>x.id===b.dataset.id);if(!row)return;
 const el=b.closest('.order')||b.parentNode,r=el.getBoundingClientRect();EDIT={t,id:row.id};S.tx=t;render();
 const p=t==='income'?'i':'e';$(p+'Date').value=row.date;$(p+'Wal').value=row.wallet;$(p+'Note').value=row.note||'';if(t==='expense')$('eCat').value=row.category;
 const fm=$(t==='income'?'formI':'formE'),h=fm.querySelector('.txh b');if(h){h.dataset.o=h.textContent;h.textContent=t==='income'?'Edit pemasukan':'Edit pengeluaran'}
 const bd=doc.createElement('div');bd.className='txx-edit';bd.innerHTML='<span>EDIT</span><b></b>';bd.lastChild.textContent=(row.date||'')+' · '+money(row.amount);fm.prepend(bd);
 ghost(el,r);el.classList.add('txx-lift');lifted=el;$(p+'Amt').value='';$(p+'Amt')._upd(false);TXPOP.open();
 setTimeout(()=>{markAll();an(bd,[{transform:'scaleX(.2)',opacity:0},{transform:'none',opacity:1}],{duration:560});fm.querySelectorAll('.field').forEach((f,i)=>an(f,[{clipPath:'inset(0 100% 0 0 round 16px)',opacity:.2},{clipPath:'inset(0 0 0 0 round 16px)',opacity:1}],{duration:560,delay:i*70,easing:EO}));countUp($(p+'Amt'),row.amount)},reduce()?0:420)}
doc.addEventListener('click',e=>{const b=e.target.closest('.txx-ed');if(b)startEdit(b)});
/* bersih-bersih saat popup tertutup (simpan atau batal) */
new MutationObserver(()=>{const open=doc.body.classList.contains('pop-open');if(open){markAll();setTimeout(markAll,650);return}
 doc.querySelectorAll('.txx-edit').forEach(x=>x.remove());doc.querySelectorAll('.txf .txh b[data-o]').forEach(h=>{h.textContent=h.dataset.o;delete h.dataset.o});
 if(lifted){const l=lifted;lifted=null;an(l,[{transform:'scale(.985)'},{transform:'scale(1.02,.98)'},{transform:'none'}],{duration:520});l.classList.remove('txx-lift')}
 if(EDIT){EDIT=null;['formI','formE'].forEach(i=>$(i)&&$(i).reset());$('iDate').value=today();$('eDate').value=today();markAll()}}).observe(doc.body,{attributes:true,attributeFilter:['class']});
window.TXEDIT={start:startEdit,get editing(){return EDIT}};
})();
