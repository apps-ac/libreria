'use strict';
/* ---------- pagina di un autore: i suoi libri che hai e che non hai ---------- */
// elenco da Open Library (un'opera per riga, con il titolo italiano se c'è); Google Libri aggiunge copertine e titoli italiani
// KA: elenchi già scaricati, si possono perdere. st.ug: unioni fatte a mano, opera -> 'b:id' di un libro mio o 'w:opera'
const KA='la-mia-libreria-autori',GA=864e5,MAXA=600;
let AU=null;const au=()=>{if(!AU){try{AU=JSON.parse(leggiLS(KA))}catch{}if(!AU?.a||!AU.r)AU={a:{},r:{}}}return AU};
function salvaAu(){const a=au(),k=Object.keys(a.a).sort((x,y)=>a.a[y].q-a.a[x].q);k.slice(8).forEach(x=>delete a.a[x]);const r=Object.keys(a.r);r.slice(0,-1500).forEach(x=>delete a.r[x]);if(!scriviLS(KA,JSON.stringify(a))){k.slice(1).forEach(x=>delete a.a[x]);scriviLS(KA,JSON.stringify(a))}}
// più autori separati da virgola; «Cognome, Nome» resta intero
function autori(s){const p=String(s||'').split(/\s*[,;&]\s*|\s+e\s+/).map(x=>x.trim()).filter(Boolean);return p.length>1&&p.every(x=>x.split(/\s+/).length>1)?uniq(p):s?[s]:[]}
const tastoA=n=>`<button type="button" class="au" data-au="${esc(n)}">${esc(n)}</button>`;
// stesso autore: nome e cognome anche invertiti, o nome puntato
function stAut(a,b){const x=norm(a).split(' ').filter(Boolean),y=norm(b).split(' ').filter(Boolean);if(!x.length||!y.length)return false;if([...x].sort().join(' ')===[...y].sort().join(' '))return true;
 if(x.length<2||y.length<2||x.at(-1)!==y.at(-1))return false;const[c,l]=x[0].length<y[0].length?[x[0],y[0]]:[y[0],x[0]];return c.length===1&&l.startsWith(c)}
const miei=n=>all().filter(i=>autori(B(i).a).some(a=>stAut(a,n)));
const rk=b=>norm(b.s||cog(b.a))+'|'+serrato(b.t),opereMie=()=>new Set(all().map(i=>au().r[rk(B(i))]).filter(Boolean));
const TK=t=>titV(t).join('');
// serie e numero: «One Piece, Vol. 18 (…)», «One Piece 1: Romance Dawn», «One Piece nº 01»
function volume(t){const s=String(t||''),m=s.match(/^(.+?)[\s,.:(\-–]+(?:volume|vol|tome|tomo|band|bd|n[º°o]?)[.º°]*\s*0*(\d{1,3})(?!\d|\s*[-–]\s*\d)/i)||s.match(/^(.+?)[\s,]+0*(\d{1,3})(?=\s*$|\s*[:.(])/);return m&&norm(m[1])?{s:m[1].trim(),k:norm(m[1]),n:+m[2]}:null}
const LAT=t=>/[a-z]/.test(norm(t));

let na=null,pila=[],nt=0,nmax=40; // na: {n nome, x opere, inc titoli non abbinati, tot, cer in corso, err}; pila: da dove si arriva
const fa={f:'',o:'r',l:'*',le:''},aperte=new Set();
function apriAutore(n,da){if($('dv').open)$('dv').close();if(view==='N'&&na&&norm(na.n)===norm(n)&&!da)return;
 if(view!=='N')pila=[];pila.push({v:view,y:SC.scrollTop,b:da||null,n:view==='N'?na.n:null});mostraA(n)}
function mostraA(n){Object.assign(fa,{f:'',l:'*',le:''});nmax=40;aperte.clear();const c=au().a[norm(n)];na={n,x:c?.x||[],inc:c?.inc||[],tot:c?.tot||0,q:c?.q||0};go('N');if(!c||Date.now()-c.q>30*GA)scarica()}
function indietro(){const p=pila.pop();nt++;if(!p)return go('E');if(p.v==='N')mostraA(p.n);else go(p.v);if(p.v==='E'&&lm==='t')while(fatte<righeL.length&&SC.scrollHeight<p.y+SC.clientHeight)altreRighe();SC.scrollTo(0,p.y);if(p.b&&B(p.b))dettagli(p.b)}
$('nin').onclick=indietro;$('nag').onclick=()=>scarica();
document.addEventListener('click',e=>{const b=e.target.closest('[data-au]');if(!b)return;const da=$('dv').open&&$('dv').contains(b)?vd:null;if(da&&view==='N'&&norm(na.n)===norm(b.dataset.au))return $('dv').close();apriAutore(b.dataset.au,da)});

/* ---------- ricerca ---------- */
const OLS='https://openlibrary.org/search.json?';
function opera(d){const e=d.editions?.docs?.[0],it=e?.language?.includes('ita'),t=String(d.title||''),et=String(e?.title||''),T=it&&et?et:!LAT(t)&&LAT(et)?et:t||et;
 return{k:String(d.key||'').split('/').pop(),t:T.slice(0,160),...(t&&t!==T?{o:t.slice(0,160)}:{}),...(d.first_publish_year?{y:d.first_publish_year}:{}),l:uniq((d.language||[]).map(x=>LG3[x]||'Altra')),c:(it&&e.cover_i>0?e.cover_i:0)||(d.cover_i>0?d.cover_i:0)||(e?.cover_i>0?e.cover_i:0)}}
async function scarica(){const io=++nt,A=na,n=A.n,vale=()=>io===nt&&na===A;A.err='';
 if(!navigator.onLine){A.err='Sei senza internet: vedi i libri che hai'+(A.x.length?' e l’ultimo elenco scaricato.':'.');return disAut()}
 if(/…|\.\.\.$/.test(n)){A.err='Nome incompleto: correggilo con «Modifica» nella scheda del libro.';return disAut()}
 A.cer='Cerco gli altri libri…';disAut();
 try{const q=s=>get(OLS+new URLSearchParams({author:n,lang:'it',fields:'key,title,author_key,author_name,first_publish_year,language,cover_i,editions,editions.title,editions.language,editions.cover_i',limit:'100',offset:String(s)}),30000);
  const r=await q(0);if(!vale())return;const tot=+r.numFound||0,docs=[...(r.docs||[])];let monco=false;
  // gli altri blocchi, due per volta
  for(let s=100;s<Math.min(tot,MAXA);s+=200){A.cer=`Cerco gli altri libri… ${docs.length} di ${tot}`;disAut();const y=await Promise.allSettled([s,s+100].filter(v=>v<Math.min(tot,MAXA)).map(q));if(!vale())return;for(const z of y)z.status==='fulfilled'?docs.push(...(z.value.docs||[])):monco=true}
  // l'autore giusto: i codici con questo nome, e quello più frequente (con i nomi in altra scrittura)
  const con={},buoni=new Set();for(const d of docs)(d.author_key||[]).forEach((k,i)=>{con[k]=(con[k]||0)+1;if(stAut(d.author_name?.[i]||'',n))buoni.add(k)});const top=Object.keys(con).sort((a,b)=>con[b]-con[a])[0];if(top&&con[top]>=docs.length/2)buoni.add(top);
  // fuori le antologie con tanti autori
  A.x=docs.filter(d=>d.key&&d.title&&(d.author_key||[]).length<=8&&(d.author_key||[]).some(k=>buoni.has(k))).map(opera);A.tot=tot;A.inc=[];A.monco=monco;
  A.cer='Controllo i doppioni…';disAut();await abbinaMiei(A,vale);if(!vale())return;disAut();await daGoogle(A,vale);if(!vale())return;
  A.q=Date.now();A.cer='';if(!monco)au().a[norm(n)]={q:A.q,x:A.x,inc:A.inc,tot};salvaAu();disAut()
 }catch{if(!vale())return;A.cer='';A.err='Open Library non risponde. Riprova con «Aggiorna elenco».';disAut()}}
// cerca l'opera di un titolo, anche tradotto. '' = nessuna; errore = non si sa
async function operaDi(t,a){const r=await get(OLS+new URLSearchParams({title:parole(t).join(' '),author:a,fields:'key,title',limit:'1'}),12000);return String(r.docs?.[0]?.key||'').split('/').pop()}
async function inFila(x,f,n=3){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<x.length)await f(x[i++])}))}
async function abbinaMiei(A,vale){const r=au().r,ser=serieDi(A),t=new Set(A.x.flatMap(w=>[TK(w.t),TK(w.o||w.t)])),x=miei(A.n).filter(i=>{const b=B(i),v=volume(b.t);return b.g!==Q&&!(v&&ser.has(v.k))&&!r[rk(b)]&&!t.has(TK(b.t))}).slice(0,25);
 await inFila(x,async i=>{if(!vale())return;const b=B(i);try{const k=await operaDi(b.t,b.s||cog(b.a));if(k)r[rk(b)]=k}catch{}})}
async function daGoogle(A,vale){let v=[];for(const da of[1,21]){try{const y=voci(await gscript(`inauthor:"${A.n.replace(/"/g,'')}"`,20,da));v.push(...y);if(y.length<20)break}catch{break}}if(!vale())return;
 v=v.filter(y=>y.t&&autori(y.a).some(a=>stAut(a,A.n)));const ind=()=>{const m=new Map();for(const w of A.x)for(const t of[w.t,w.o])if(t)m.set(TK(t),w);return m};let m=ind();const senza=new Map(),ser=serieDi(A),mt=new Set(miei(A.n).map(i=>TK(B(i).t)));
 for(const y of v){const w=m.get(TK(y.t))||m.get(TK(y.t.split(/[:(]/)[0]));if(w){if(!w.c&&!w.g&&y.c)w.g=y.c.slice(2)}else if(y.l==='Italiano'&&!mt.has(TK(y.t))){const o=volume(y.t);if(!(o&&ser.has(o.k)))senza.set(TK(y.t),y)}}
 // titoli italiani senza riscontro: si cerca a quale opera appartengono; se non si trova restano a parte
 const cg=norm(cog(A.n)),inc=[];await inFila([...senza.values()].slice(0,10),async y=>{if(!vale())return;let k='';try{k=await operaDi(y.t,cg)}catch{}const w=k&&A.x.find(w=>w.k===k);if(w){if(!w.l.includes('Italiano')){w.o??=w.t;w.t=y.t;w.l.push('Italiano')}if(!w.c&&!w.g&&y.c)w.g=y.c.slice(2)}else inc.push({t:y.t.slice(0,160),y:+y.y||0,g:y.c?y.c.slice(2):''})});
 if(vale())A.inc=inc}

/* ---------- doppioni e serie ---------- */
// serie: almeno 3 numeri diversi con lo stesso titolo, oppure almeno 2 volumi miei
function serieDi(A){const c=new Map(),metti=(t,mio)=>{const v=volume(t);if(!v)return;const s=c.get(v.k)||{k:v.k,s:v.s,n:new Set(),m:new Set()};(mio?s.m:s.n).add(v.n);if(mio)s.s=v.s;c.set(v.k,s)};for(const w of A.x){const v=volume(w.t)?w.t:w.o;if(v)metti(v)}for(const i of miei(A.n))metti(B(i).t,true);
 for(const[k,s]of c)if(new Set([...s.n,...s.m]).size<3&&s.m.size<2)c.delete(k);return c}
function calcola(A){const ser=serieDi(A),mi=miei(A.n),ug=st.ug||{},r=au().r,capo=new Map(),per=new Map();
 const io=[];for(const i of mi){const b=B(i),v=volume(b.t);if(v&&ser.has(v.k))(ser.get(v.k).ids??=new Map()).set(v.n,[...(ser.get(v.k).ids?.get(v.n)||[]),i]);else io.push({i,b})}
 const diK=new Map(),diT=new Map();for(const o of io){const k=r[rk(o.b)];if(k)diK.set(k,o);diT.set(TK(o.b.t),o)}
 // un'altra voce con lo stesso originale di un libro mio è sempre quel libro
 for(const w of A.x){const o=diK.get(w.k)||diT.get(TK(w.t))||w.o&&diT.get(TK(w.o));if(o)for(const t of[w.t,w.o])if(t&&!diT.has(TK(t)))diT.set(TK(t),o)}
 const man=[],out=[],serA=w=>{for(const t of[w.t,w.o]){const v=t&&volume(t);if(v&&ser.has(v.k))return v;if(t&&ser.has(norm(t)))return{k:norm(t)}}};
 const trovaW=k=>A.x.find(w=>w.k===k);
 for(const w of A.x){const v=serA(w);if(v){const s=ser.get(v.k);if(v.n!=null){(s.w??=new Map());const p=s.w.get(v.n);if(!p)s.w.set(v.n,{...w,l:[...w.l]});else{p.l=uniq([...p.l,...w.l]);p.c||=w.c}if(w.y&&!(s.y<=w.y))s.y=w.y}continue}
  const u=ug[w.k];if(u){const o=u.startsWith('b:')?B(u.slice(2)):u.startsWith('w:')&&trovaW(u.slice(2));if(o){man.push({w,o});if(u.startsWith('b:')){const q=io.find(q=>q.i===u.slice(2));if(q&&w.y&&!(q.y<=w.y))q.y=w.y}continue}}
  const o=diK.get(w.k)||diT.get(TK(w.t))||w.o&&diT.get(TK(w.o));if(o){if(w.y&&!(o.y<=w.y))o.y=w.y;continue}
  // stesso titolo in due voci: resta una sola, con i dati di entrambe
  const c=[w.t,w.o].filter(Boolean).map(t=>per.get(TK(t))).find(Boolean);if(c){if(w.y&&!(c.y<=w.y))c.y=w.y;c.l=uniq([...c.l,...w.l]);c.c||=w.c;c.g||=w.g;for(const t of[w.t,w.o])if(t)per.set(TK(t),c);continue}
  const n={...w,l:[...w.l]};out.push(n);for(const t of[w.t,w.o])if(t)per.set(TK(t),n)}
 return{io,ser:[...ser.values()],man,w:out}}
// un libro che non ho, nella forma usata da Consigli e Aggiungi
function daOpera(w,n){const L=['Italiano','Inglese','Giapponese'],bg=COL[w.t.length%COL.length],cop=w.c?'o:'+w.c:w.g?'g:'+w.g:'';return{t:w.t,a:n,s:cog(n),g:Q,l:L.find(x=>w.l?.includes(x))||(w.l?.length?'Altra':'?'),bg,fg:chiaro(bg)?'#17181a':'#ffffff',ok:'Open Library',...(w.k?{w:w.k}:{}),...(w.y?{y:w.y}:{}),...(cop?{cop}:{})}}
const interessa=c=>(st.des||[]).some(o=>o.w&&c.w?o.w===c.w:uguale(o,c));
function volInt(s,n){const w=s.w?.get(n);return{...daOpera(w||{t:s.s},na.n),t:s.s+' '+n}}

// lingue dei miei libri: le opere solo in altre lingue sono quasi sempre traduzioni, di base nascoste
const mieLin=()=>uniq(all().map(i=>B(i).l)).filter(l=>l&&l!=='?'&&l!=='Altra');
/* ---------- disegno ---------- */
let D=null;
function disAut(){if(!na)return;const A=na;D=calcola(A);const{io,ser,w,man}=D;$('nno').textContent=A.n;
 const nM=ser.reduce((a,s)=>a+[...(s.ids?.values()||[])].flat().length,0),h=io.length+nM,manca=s=>[...(s.w?.keys()||[])].filter(n=>!s.ids?.has(n)),mv=ser.reduce((a,s)=>a+manca(s).length,0),
  ML=mieLin(),okW=x=>!fa.l||(fa.l==='*'?x.l.some(l=>ML.includes(l))||interessa(daOpera(x,A.n)):x.l.includes(fa.l)),wv=w.filter(okW),Dw=w.filter(x=>interessa(daOpera(x,A.n))),Ds=ser.reduce((a,s)=>a+manca(s).filter(n=>interessa(volInt(s,n))).length,0);
 $('nst').innerHTML=(A.cer?`<p>${esc(A.cer)}</p>`:'')+(A.err?`<p>${esc(A.err)}</p>`:'')+(!A.cer&&A.x.length?`<p>Elenco di Open Library${A.q?' del '+new Date(A.q).toLocaleDateString('it-IT'):''}: può non essere completo.${A.tot>MAXA?` Letti i primi ${MAXA} su ${A.tot}.`:''}${A.monco?' Una parte non è arrivata: tocca «Aggiorna elenco».':''}</p>`:!A.cer&&!A.err&&A.q?'<p>Nessun altro libro trovato con questo nome.</p>':'');
 $('nfi').innerHTML=[['','Tutti',h+wv.length+mv],['h','Ce l’ho',h],['m','Non ce l’ho',wv.length+mv],['d','Mi interessa',Dw.length+Ds]].map(([k,t,n])=>`<button data-nf="${k}" aria-pressed="${fa.f===k}">${t}<br>${n}</button>`).join('');
 const lin=uniq([...io.map(o=>o.b.l),...w.flatMap(x=>x.l)]).filter(x=>x&&x!=='?').sort(nat);if(fa.l&&fa.l!=='*'&&!lin.includes(fa.l))fa.l='*';$('nli').innerHTML='<option value="*">Quelle dei miei libri</option><option value="">Tutte</option>'+lin.map(x=>`<option>${esc(x)}</option>`).join('');$('nli').value=fa.l;$('nor').value=fa.o;$('nle').value=fa.le;
 const okL=b=>!fa.le||(fa.le==='N'?!iniz(b):b.st===fa.le),okG=l=>!fa.l||fa.l==='*'||l.includes(fa.l);
 const ord=(t,y,v)=>(a,b)=>fa.o==='t'?nat(t(a),t(b)):fa.o==='s'?v(b)-v(a)||nat(t(a),t(b)):(fa.o==='r'?(y(b)||0)-(y(a)||0):(y(a)||9999)-(y(b)||9999))||nat(t(a),t(b));
 const mie=fa.f===''||fa.f==='h'?io.filter(o=>okL(o.b)&&okG([o.b.l])).sort(ord(o=>o.b.t,o=>o.y,o=>haV(o.b)?o.b.v:-1)):[];
 const non=fa.le||fa.f==='h'?[]:(fa.f==='d'?Dw:w).filter(okW).sort(ord(x=>x.t,x=>x.y,()=>0));
 // con il filtro di lingua le serie si vedono per i volumi miei in quella lingua
 const sr=ser.map(s=>({s,m:[...(s.ids||[])].filter(([,x])=>x.some(i=>okL(B(i))&&okG([B(i).l]))).map(([n])=>n),no:fa.le||fa.f==='h'?[]:manca(s).filter(n=>okG(s.w.get(n).l)&&(fa.f!=='d'||interessa(volInt(s,n))))})).map(o=>({...o,m:fa.f==='m'||fa.f==='d'?[]:o.m})).filter(o=>o.m.length||o.no.length).sort((a,b)=>b.m.length-a.m.length||b.no.length-a.no.length);
 const riga=({i,b,y})=>`<div class="ir" style="display:flex;border-bottom:1px solid var(--line)"><button class="it" data-b="${esc(i)}">${mini(i)}<span><b>${esc(b.t)}</b><span class="small">${esc([y,STATI[b.st]||'Non letto',haV(b)&&nst(b.v)].filter(Boolean).join(', '))}</span></span></button></div>`;
 const num=x=>[...x].sort((a,b)=>a-b),serie1=({s,m,no})=>{const ap=aperte.has(s.k),mm=num(m),nn=num(no);return`<div style="border-bottom:1px solid var(--line);padding:12px 0"><b>${esc(s.s)}</b><p class="small" style="margin:0 0 6px">${[mm.length&&`Ne hai ${mm.length}: ${mm.slice(0,30).join(', ')}${mm.length>30?'…':''}`,nn.length&&`${fa.f==='d'?'Ti interessano':'Non hai'} ${nn.length===1?'1 volume':nn.length+' volumi'}`].filter(Boolean).join('. ')}.</p><button data-nsr="${esc(s.k)}" aria-expanded="${ap}">${ap?'Chiudi':'Vedi i volumi'}</button>${ap?`<p class="small" style="margin:8px 0 0">${mm.length?'Neri: ce li hai, toccali per la scheda. ':''}${nn.length?'Bianchi: toccali se ti interessano, diventano rossi.':''}</p><div class="nvo">${num([...mm,...nn]).map(n=>{const mio=m.includes(n),x=!mio&&interessa(volInt(s,n));return mio?`<button class="mio" data-b="${esc(s.ids.get(n)[0])}" aria-label="${esc(s.s)} ${n}, ce l’hai">${n}</button>`:`<button class="${x?'int':''}" data-nvi="${esc(s.k)}|${n}" aria-pressed="${x}" aria-label="${esc(s.s)} ${n}, mi interessa" style="${x?'background:#fff;color:var(--red)':''}">${n}</button>`}).join('')}</div>`:''}</div>`};
 const carta=x=>{const c=daOpera(x,A.n),l=x.l.filter(y=>y!=='Altra'),L=[...l.slice(0,3),...(x.l.length>Math.min(3,l.length)?['altre']:[])];return`<div class="cns">${vCop(c,'')}<div><h3>${esc(x.t)}</h3><p class="small">${esc([x.y||'Anno non indicato',L.join(', ')].filter(Boolean).join('. '))}${x.o&&TK(x.o)!==TK(x.t)?`<br>Originale: ${esc(x.o)}`:''}</p><div class="tre"><button data-nw="si" data-k="${esc(x.k)}" aria-pressed="${interessa(c)}">Mi interessa</button><button data-nw="ho" data-k="${esc(x.k)}">Ce l’ho già</button><button data-nw="un" data-k="${esc(x.k)}">È lo stesso libro</button></div></div></div>`};
 const tit=(t,n)=>`<h2 style="border-bottom:2px solid var(--ink);padding-bottom:4px;display:flex;justify-content:space-between;margin-bottom:0"><span>${t}</span><span>${n}</span></h2>`;
 const inc=fa.f===''||fa.f==='m'?fa.le?[]:A.inc.filter(x=>!w.some(y=>TK(y.t)===TK(x.t))&&!miei(A.n).some(i=>TK(B(i).t)===TK(x.t))):[];
 $('nel').innerHTML=(sr.length?tit('Serie',sr.length)+sr.map(serie1).join(''):'')+(mie.length?tit(sr.length?'Altri che hai':'Ce li hai',mie.length)+mie.map(riga).join(''):'')+(non.length?tit(fa.f==='d'?'Ti interessano':'Non li hai',non.length)+non.slice(0,nmax).map(carta).join('')+(non.length>nmax?`<button id="npi" style="width:100%;margin-top:12px">Mostra altri ${Math.min(40,non.length-nmax)}</button>`:''):'')+(fa.l==='*'&&non.length+mie.length+sr.length&&fa.f!=='h'&&fa.f!=='d'&&!fa.le&&w.length>wv.length?`<button id="nal" style="width:100%;margin-top:12px">${w.length-wv.length===1?'1 nascosto':w.length-wv.length+' nascosti'}: lingua diversa o non indicata. Mostra</button>`:'')+(sr.length+mie.length+non.length?'':`<p style="margin-top:18px">${A.cer?'':fa.f==='d'?'Ancora nessuno. Tocca «Mi interessa» su un libro.':'Nessun libro con questi filtri.'}</p>`)+
  (inc.length?`<details style="margin-top:18px"><summary>Forse doppioni (${inc.length})</summary><p class="small">Titoli italiani trovati solo su Google Libri: non so a quale libro corrispondono.</p><ul>${inc.map(x=>`<li>${esc(x.t)}${x.y?', '+x.y:''}</li>`).join('')}</ul></details>`:'')+
  (man.length?`<details style="margin-top:10px"><summary>Uniti da te (${man.length})</summary>${man.map(({w,o})=>`<div class="ri"><span><b>${esc(w.t)}</b><span class="small">Uguale a: ${esc(o.t)}</span></span><button data-nw="se" data-k="${esc(w.k)}">Separa</button></div>`).join('')}</details>`:'')}
const disFermo=()=>{const y=SC.scrollTop,ap=[...$('nel').querySelectorAll('details')].map(d=>d.open);disAut();$('nel').querySelectorAll('details').forEach((d,i)=>d.open=!!ap[i]);SC.scrollTo(0,y)};
$('nfi').onclick=e=>{const b=e.target.closest('[data-nf]');if(!b)return;fa.f=b.dataset.nf;if('md'.includes(fa.f)&&fa.f)fa.le='';nmax=40;disFermo()};
for(const[i,k]of[['nor','o'],['nli','l'],['nle','le']])$(i).onchange=()=>{fa[k]=$(i).value;nmax=40;disFermo()};
function scambiaInt(c){st.des??=[];const i=st.des.findIndex(o=>o.w&&c.w?o.w===c.w:uguale(o,c));i<0?st.des.unshift(c):st.des.splice(i,1);save();disFermo();if(i<0)toast('Aggiunto a «Mi interessano», in Consigli')}
$('nel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='npi'){nmax+=40;return disFermo()}
 if(b.id==='nal'){fa.l='';nmax=40;return disFermo()}
 if(d.nsr!=null){aperte.has(d.nsr)?aperte.delete(d.nsr):aperte.add(d.nsr);return disFermo()}
 if(d.nvi){const j=d.nvi.lastIndexOf('|'),s=D.ser.find(s=>s.k===d.nvi.slice(0,j));return s&&scambiaInt(volInt(s,+d.nvi.slice(j+1)))}
 if(!d.nw)return;if(d.nw==='se'){delete st.ug[d.k];save();return disFermo()}
 const x=D.w.find(w=>w.k===d.k);if(!x)return;if(d.nw==='si')return scambiaInt(daOpera(x,na.n));if(d.nw==='un')return apriUnisci(x);
 const{t,a,s,g,cop,l}=daOpera(x,na.n);qui=pb=null;au().r[norm(s)+'|'+serrato(t)]=x.k;salvaAu();apri({t,a,s,g,...(cop?{cop}:{}),l:l==='?'?'Italiano':l})};
// «è lo stesso libro»: l'altro titolo, tra i miei e tra quelli che non ho
let un=null;function apriUnisci(x){un=x;$('unp').textContent=`«${x.t}» è uguale a quale di questi?`;const r=(k,t,s)=>`<button class="it" data-un="${esc(k)}"><span><b>${esc(t)}</b><span class="small">${esc(s)}</span></span></button>`;
 $('unl').innerHTML=D.io.map(o=>r('b:'+o.i,o.b.t,'Ce l’hai')).join('')+D.w.filter(w=>w.k!==x.k).sort((a,b)=>nat(a.t,b.t)).map(w=>r('w:'+w.k,w.t,[w.y,w.o].filter(Boolean).join(', ')||'Non ce l’hai')).join('')||'<p>Nessun altro libro di questo autore.</p>';$('dun').showModal();$('dun').scrollTop=0}
$('unx').onclick=()=>$('dun').close();
$('unl').onclick=e=>{const v=e.target.closest('[data-un]')?.dataset.un;if(!v)return;const k=un.k,t=un.t;st.ug??={};const pr={...st.ug};
 // chi era già unito a questo passa al nuovo
 for(const z in st.ug)if(st.ug[z]==='w:'+k)st.ug[z]=v;st.ug[k]=v;const des=st.des;if(v[0]==='b'&&des)st.des=des.filter(o=>o.w!==k);save();$('dun').close();disFermo();toast(`«${t}» unito`,null,[['Annulla',()=>{st.ug=pr;if(des)st.des=des;save();disFermo()}]])};
