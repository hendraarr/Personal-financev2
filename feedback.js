/* Fase 6 (Akun 6): dialog custom (askC/askP), toast (alert), hapus beranimasi, error/loading. Dimuat SEBELUM app.js (tanpa bergantung global app saat load; global dipakai lazy). */
(()=>{
const doc=document,H=doc.documentElement,EZ='cubic-bezier(.3,1.35,.4,1)',EO='cubic-bezier(.2,.9,.25,1)';
const reduce=()=>(doc.readyState==='complete'&&!H.classList.contains('lq-on'))||matchMedia('(prefers-reduced-motion:reduce)').matches;
const an=(e,k,o)=>e.animate&&!reduce()?e.animate(k,Object.assign({duration:500,easing:EZ},o)):null;
const el=(t,c,x)=>{const e=doc.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const IC={trash:'<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',q:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7"/>',err:'<path d="M12 7v6M12 17h.01"/>',warn:'<path d="M12 8v5M12 17h.01"/>',info:'<path d="M12 11v6M12 7h.01"/>'};
/* ---------- dialog ---------- */
function dlg(o){return new Promise(res=>{const bg=el('div','fb-bg'),c=el('div','fb-card'+(o.danger?' dng':'')),last=doc.activeElement;c.setAttribute('role','alertdialog');c.setAttribute('aria-modal','true');
 const ic=el('div','fb-ico');ic.innerHTML='<svg viewBox="0 0 24 24">'+(o.danger?IC.trash:IC.q)+'</svg>';c.append(ic,el('h4','',o.title),el('p','',o.msg||''));
 let inp=null;if(o.input){inp=el('input');inp.value=o.def==null?'':o.def;c.append(inp)}
 const a=el('div','fb-acts'),no=el('button','',o.cancel||'Batal'),ok=el('button','ok',o.okText||'OK');no.type=ok.type='button';a.append(no,ok);c.append(a);bg.append(c);doc.body.append(bg);
 an(bg,[{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});
 const cr=c.getBoundingClientRect(),ar=o.anchor&&o.anchor.getBoundingClientRect(),dx=ar?ar.left+ar.width/2-(cr.left+cr.width/2):0,dy=ar?ar.top+ar.height/2-(cr.top+cr.height/2):60;
 an(c,[{transform:`translate(${dx}px,${dy}px) scale(.15,.1)`,borderRadius:'50%',opacity:0},{transform:'translate(0,-8px) scale(1.06,1.08)',borderRadius:'38px',opacity:1,offset:.6},{transform:'scale(.98,.98)',offset:.8},{transform:'none',borderRadius:'30px'}],{duration:640});
 let done=false;const fin=v=>{if(done)return;done=true;doc.removeEventListener('keydown',kd,true);const x=an(c,[{transform:'none',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5}px) scale(.55,.4)`,borderRadius:'50%',opacity:0}],{duration:300,easing:EO,fill:'forwards'});an(bg,[{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});const f=()=>{bg.remove();last&&last.focus&&last.focus({preventScroll:true});res(v)};x?x.onfinish=f:f()};
 const kd=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fin(o.input?null:false)}else if(e.key==='Enter'&&inp&&doc.activeElement===inp){e.preventDefault();fin(inp.value)}else if(e.key==='Tab'){const l=[...c.querySelectorAll('input,button')],i=l.indexOf(doc.activeElement);e.preventDefault();l[(i+(e.shiftKey?-1:1)+l.length)%l.length].focus()}};
 doc.addEventListener('keydown',kd,true);no.onclick=()=>fin(o.input?null:false);ok.onclick=()=>fin(o.input?inp.value:true);bg.addEventListener('pointerdown',e=>{if(e.target===bg)fin(o.input?null:false)});
 setTimeout(()=>(inp||(o.danger?no:ok)).focus({preventScroll:true}),60)})}
window.askC=q=>dlg({title:/hapus/i.test(q)?'Hapus data?':'Konfirmasi',msg:q,okText:/hapus/i.test(q)?'Hapus':'OK',danger:/hapus/i.test(q)});
window.askP=(q,d)=>dlg({title:q,input:true,def:d,okText:'OK'});
/* ---------- toast ---------- */
let box=null;
function toast(kind,msg,o){o=o||{};if(!box){box=el('div','fb-toasts');doc.body.append(box)}const t=el('div','fb-t '+kind),i=el('i');i.innerHTML='<svg viewBox="0 0 24 24">'+IC[kind==='ok'?'ok':kind]+'</svg>';t.append(i,el('span','',msg));t.setAttribute('role',kind==='err'?'alert':'status');
 if(o.retry){const b=el('button','','Coba lagi');b.onclick=()=>{kill();o.retry()};t.append(b)}box.append(t);
 an(t,[{opacity:0,transform:'translateY(36px) scale(.25,.25)',borderRadius:'50%'},{opacity:1,transform:'translateY(-6px) scale(1.12,.88)',borderRadius:'40px',offset:.55},{transform:'translateY(0) scale(.97,1.03)',offset:.78},{transform:'none',borderRadius:'999px'}],{duration:640});
 if(kind==='err')an(t,[{translate:'0'},{translate:'-9px'},{translate:'8px'},{translate:'-4px'},{translate:'0'}],{duration:460,delay:300,easing:'ease-out'});
 let gone=false;function kill(){if(gone)return;gone=true;const x=an(t,[{opacity:1,transform:'none'},{opacity:.8,transform:'translateY(14px) scale(1.06,.7)',offset:.4},{opacity:0,transform:'translateY(30px) scale(.2,.2)',borderRadius:'50%'}],{duration:420,easing:EO});x?x.onfinish=()=>t.remove():t.remove()}
 t.onclick=kill;setTimeout(kill,o.ms||(kind==='err'?6000:kind==='warn'?5000:2600))}
window.fbToast=toast;
window.alert=function(m){m=String(m);const pop=window.TXPOP&&TXPOP.state!=='closed';
 if(/menunggu|antre|offline|belum terkirim/i.test(m))return toast('warn',m);
 if(/tersimpan|berhasil|terhapus|diperbarui|connected/i.test(m)){if(!pop)toast('ok',m);return}
 if(/gagal|salah|tidak|belum|pilih|isi |harus|error|invalid/i.test(m)){if(/dompet/i.test(m))bad('iWal'),bad('eWal');if(/kategori/i.test(m))bad('eCat');return toast('err',m)}
 toast('info',m)};
function bad(id){const f=doc.getElementById(id),w=f&&f.closest('.field');if(!w||f.value)return;w.classList.remove('fb-bad');void w.offsetWidth;w.classList.add('fb-bad');setTimeout(()=>w.classList.remove('fb-bad'),900)}
addEventListener('unhandledrejection',e=>toast('err','Terjadi kesalahan: '+((e.reason&&e.reason.message)||e.reason||'tidak diketahui')+'. Data di form tetap ada, coba lagi.'));
/* status sinkron: loading cairan + error jelas */
let ls='';const sy=()=>{const s=doc.getElementById('sync');if(!s)return;const t=s.textContent;s.classList.toggle('fb-sl',/connecting|Memuat|Menyimpan|Mengirim/i.test(t));if(/⚠|Gagal/.test(t)&&t!==ls)toast('err',t.replace(/^⚠\s*/,''),{retry:()=>{s.click()}});ls=t};
addEventListener('DOMContentLoaded',()=>{const s=doc.getElementById('sync');s&&new MutationObserver(sy).observe(s,{childList:true,characterData:true,subtree:true})});
/* ---------- hapus beranimasi ---------- */
const waitFlush=async()=>{const t0=performance.now();while(typeof flushing!=='undefined'&&flushing&&performance.now()-t0<6000)await new Promise(r=>setTimeout(r,60))};
function dissolve(g,r,t){const col=t==='expense'?['#f43f5e','#fda4af','#e0434f']:['#059669','#bef264','#34d399'];
 an(g,[{transform:'none',borderRadius:'16px',opacity:1},{transform:'scale(1.03,.84)',offset:.22},{transform:'scale(.92,.32) translateY(8px)',borderRadius:'40px',opacity:.95,offset:.58},{transform:'scale(.05,.18) translateY(46px)',borderRadius:'50%',opacity:0}],{duration:760,easing:EO}).onfinish=()=>g.remove();
 for(let k=0;k<7;k++){const d=el('i','fb-drop'),s=8+Math.random()*10;Object.assign(d.style,{width:s+'px',height:s+'px',left:r.left+r.width*(.15+.7*k/6)-s/2+'px',top:r.top+r.height*.7+'px',background:col[k%3]});doc.body.append(d);
  const dy=90+Math.random()*120,dx=(Math.random()-.5)*50;an(d,[{transform:'translate(0,0) scale(1,1)',opacity:0},{transform:'translate(0,6px) scale(1,1.1)',opacity:1,offset:.15},{transform:`translate(${dx*.5}px,${dy*.4}px) scale(.8,1.7)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.3,.9)`,opacity:0}],{duration:620+k*70,delay:260+k*45,easing:'cubic-bezier(.5,0,.9,.55)'}).onfinish=()=>d.remove()}}
async function doDelete(t,id,msg,row){const all=()=>[...doc.querySelectorAll('.order')],old=all(),idx=old.indexOf(row),tops=old.map(x=>x.getBoundingClientRect().top),r=row&&row.getBoundingClientRect();let g=null;
 if(row&&!reduce()){g=row.cloneNode(true);g.classList.add('fb-ghost','fb-wait');Object.assign(g.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});doc.body.append(g);row.style.visibility='hidden'}
 const c0=window.confirm,a0=window.askC;window.confirm=()=>true;window.askC=()=>true;let ok=true;
 try{await window.delRow(t,id,msg)}catch(e){ok=false;toast('err','Gagal menghapus: '+(e&&e.message||e)+'. Data tidak diubah, coba lagi.')}finally{window.confirm=c0;window.askC=a0}
 await Promise.all([waitFlush(),new Promise(r=>setTimeout(r,420))]);
 const queued=ok&&typeof Q!=='undefined'&&Q.some(o=>o.a=='del'&&o.id===id);
 if(!ok){row&&(row.style.visibility='');g&&an(g,[{transform:'none'},{transform:'translateX(-10px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:420}).finished.then(()=>g.remove());return}
 if(g)dissolve(g,r,t);
 const nw=all();if(idx>-1&&nw.length===old.length-1)nw.forEach((e,k)=>{if(k<idx)return;const d=tops[k+1]-e.getBoundingClientRect().top;if(d)an(e,[{transform:`translateY(${d}px)`},{transform:'translateY(-4px)',offset:.7},{transform:'none'}],{duration:720,delay:260})});
 toast(queued?'warn':'ok',queued?'Terhapus di HP, menunggu kirim ke server.':'Entri dihapus.')}
doc.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[onclick^="delRow("]');if(!b)return;const m=/delRow\('([^']+)','([^']+)'(?:,'([^']*)')?\)/.exec(b.getAttribute('onclick'));if(!m)return;
 e.preventDefault();e.stopImmediatePropagation();const row=b.closest('.order');
 dlg({title:'Hapus entri ini?',msg:m[3]||'Entri akan dihapus dan tidak bisa dikembalikan.',okText:'Hapus',danger:true,anchor:row||b}).then(v=>{if(v)doDelete(m[1],m[2],m[3],row)})},true);
})();
