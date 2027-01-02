'use strict';
/* ---------- pagina di un autore: i suoi libri che hai e che non hai ---------- */
// opere da Open Library; ogni lingua ha la sua riga, con titolo e copertina di quell'edizione (A.e). Google Libri aggiunge copertine (A.g) e titoli italiani
// KA: elenchi già scaricati, si possono perdere. st.ug: unioni fatte a mano, 'opera|lingua' -> 'b:id' di un libro mio o 'w:opera|lingua' (fino alla 2.6.1 senza lingua)
const KA='la-mia-libreria-autori',GA=864e5,MAXA=600;
let AU=null;const au=()=>{if(!AU){try{AU=JSON.parse(leggiLS(KA))}catch{}if(!AU?.a||!AU.r)AU={a:{},r:{}}}return AU};
function salvaAu(){const a=au(),k=Object.keys(a.a).sort((x,y)=>a.a[y].q-a.a[x].q);k.slice(6).forEach(x=>delete a.a[x]);const r=Object.keys(a.r);r.slice(0,-1500).forEach(x=>delete a.r[x]);if(!scriviLS(KA,JSON.stringify(a))){k.slice(1).forEach(x=>delete a.a[x]);scriviLS(KA,JSON.stringify(a))}}
// più autori separati da virgola; «Cognome, Nome» resta intero
function autori(s){const p=String(s||'').split(/\s*[,;&]\s*|\s+e\s+/).map(x=>x.trim()).filter(Boolean);return p.length>1&&p.every(x=>x.split(/\s+/).length>1)?uniq(p):s?[s]:[]}
const tastoA=n=>`<button type="button" class="au" data-au="${esc(n)}">${esc(n)}</button>`;
// stesso autore: nome e cognome anche invertiti, o nome puntato
function stAut(a,b){const x=norm(a).split(' ').filter(Boolean),y=norm(b).split(' ').filter(Boolean);if(!x.length||!y.length)return false;if([...x].sort().join(' ')===[...y].sort().join(' '))return true;
 if(x.length<2||y.length<2||x.at(-1)!==y.at(-1))return false;const[c,l]=x[0].length<y[0].length?[x[0],y[0]]:[y[0],x[0]];return c.length===1&&l.startsWith(c)}
const miei=n=>all().filter(i=>autori(B(i).a).some(a=>stAut(a,n)));
const rk=b=>norm(b.s||cog(b.a))+'|'+serrato(b.t);
// titolo per i confronti, senza l'articolo iniziale: «The Young Bride» = «Young Bride»
const ART=new Set('the a an il lo la i gli le l un uno una les der die das el los las'.split(' ')),TK=t=>{const x=titV(t);return(x.length>1&&ART.has(x[0])?x.slice(1):x).join('')};
const L2=Object.create(null),lin2=L=>{if(!L2.Italiano)for(const k in LG2)L2[LG2[k]]=k;return L2[L]};
// un mio libro copre l'edizione in lingua L
const inL=(b,L)=>!L||b.l==='?'||b.l===L||b.l==='Altra'&&!['Italiano','Inglese','Giapponese'].includes(L);
const mia=c=>all().some(i=>{const b=B(i);return inL(b,c.lg||c.l)&&(au().r[rk(b)]===c.w||uguale(b,c)||stesso(b,c))});
// serie e numero: «One Piece, Vol. 18 (…)», «One Piece 1: Romance Dawn», «One Piece nº 01»
function volume(t){const s=String(t||''),m=s.match(/^(.+?)[\s,.:(\-–]+(?:volume|vol|tome|tomo|band|bd|n[º°o]?)[.º°]*\s*0*(\d{1,3})(?!\d|\s*[-–]\s*\d)/i)||s.match(/^(.+?)[\s,]+0*(\d{1,3})(?=\s*$|\s*[:.(])/);return m&&norm(m[1])?{s:m[1].trim(),k:norm(m[1]),n:+m[2]}:null}
// ricerca sul sito Feltrinelli: titolo e primo autore, così escono tutte le edizioni con i prezzi
const urlFel=b=>'https://www.lafeltrinelli.it/algolia-search?ts=as&qs=true&query='+encodeURIComponent((b.t+' '+(autori(b.a)[0]||'')).trim());
const LAT=t=>/[a-z]/.test(norm(t));

let na=null,pila=[],nt=0,nmax=40; // na: {n nome, x opere, inc titoli non abbinati, tot, cer in corso, err}; pila: da dove si arriva
const fa={f:'',o:'r',l:'*',le:''},aperte=new Set();
function apriAutore(n,da){if($('dv').open)$('dv').close();if(view==='N'&&na&&norm(na.n)===norm(n)&&!da)return;
 if(view!=='N')pila=[];pila.push({v:view,y:SC.scrollTop,b:da||null,n:view==='N'?na.n:null});mostraA(n)}
function mostraA(n){Object.assign(fa,{f:'',l:'*',le:''});nmax=40;aperte.clear();let c=au().a[norm(n)];if(!c?.e)c=null;na={n,x:c?.x||[],e:c?.e||{},g:c?.g||{},inc:c?.inc||[],tot:c?.tot||0,q:c?.q||0};go('N');if(!c||Date.now()-c.q>30*GA)scarica()}
function indietro(){const p=pila.pop();nt++;if(!p)return go('E');if(p.v==='N')mostraA(p.n);else go(p.v);if(p.v==='E'&&lm==='t')while(fatte<righeL.length&&SC.scrollHeight<p.y+SC.clientHeight)altreRighe();SC.scrollTo(0,p.y);if(p.b&&B(p.b))dettagli(p.b)}
$('nin').onclick=indietro;$('nag').onclick=()=>scarica();
document.addEventListener('click',e=>{const b=e.target.closest('[data-au]');if(!b)return;const da=$('dv').open&&$('dv').contains(b)?vd:null;if(da&&view==='N'&&norm(na.n)===norm(b.dataset.au))return $('dv').close();if($('dxx').open)$('dxx').close();apriAutore(b.dataset.au,da)});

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
  const ed={};for(const d of docs)if(d.key)edizione(ed,d,'Italiano');A.e={Italiano:ed};A.g={};
  A.x=docs.filter(d=>d.key&&d.title&&(d.author_key||[]).length<=8&&(d.author_key||[]).some(k=>buoni.has(k))).map(opera);A.tot=tot;A.inc=[];A.monco=monco;
  for(const L of mieLin())if(L!=='Italiano'){A.cer='Cerco le edizioni in '+L.toLowerCase()+'…';disAut();if(!await lingueDi(A,L,vale))monco=A.monco=true;if(!vale())return}
  A.cer='Controllo i doppioni…';disAut();await abbinaMiei(A,vale);if(!vale())return;disAut();await daGoogle(A,vale);if(!vale())return;
  A.q=Date.now();A.cer='';if(!monco)tieniA(A);disAut()
 }catch{if(!vale())return;A.cer='';A.err='Open Library non risponde. Riprova con «Aggiorna elenco».';disAut()}}
const tieniA=A=>{if(A.monco||!A.q)return;au().a[norm(A.n)]={q:A.q,x:A.x,e:A.e,g:A.g,inc:A.inc,tot:A.tot};salvaAu()};
// l'archivio dà l'edizione nella lingua chiesta, se la trova; altrimenti un'altra, che qui si scarta
function edizione(m,d,L){const e=d.editions?.docs?.[0];if(e?.title&&(e.language||[]).some(x=>LG3[x]===L))m[String(d.key).split('/').pop()]={t:String(e.title).trim().slice(0,160),...(e.cover_i>0?{c:e.cover_i}:{})}}
// titoli e copertine in una lingua; false se non arrivano tutti
async function lingueDi(A,L,vale){const c=lin2(L);if(!c||A.e[L])return true;const m={};if(A.x.some(w=>w.l.length>1&&w.l.includes(L)||w.l[0]===L)){const P=[];for(let s=0;s<Math.min(A.tot,MAXA);s+=100)P.push(s);let ok=true;
  await inFila(P,async s=>{if(!vale()||!ok)return;try{const r=await get(OLS+new URLSearchParams({author:A.n,lang:c,fields:'key,editions,editions.title,editions.language,editions.cover_i',limit:'100',offset:String(s)}),30000);for(const d of r.docs||[])if(d.key)edizione(m,d,L)}catch{ok=false}},2);if(!ok)return false}
 if(vale())A.e[L]=m;return true}
async function cambiaLin(L){const A=na,vale=()=>na===A;if(!lin2(L)||A.e[L]||A.cer||!A.q)return;if(!navigator.onLine)return toast('Serve internet per i titoli in '+L.toLowerCase());A.cer='Cerco le edizioni in '+L.toLowerCase()+'…';disFermo();const ok=await lingueDi(A,L,vale);if(!vale())return;A.cer='';A.err=ok?'':'Open Library non risponde: mancano alcuni titoli in '+L.toLowerCase()+'.';if(ok)tieniA(A);disFermo()}
// cerca l'opera di un titolo, anche tradotto. '' = nessuna; errore = non si sa
async function operaDi(t,a){const r=await get(OLS+new URLSearchParams({title:parole(t).join(' '),author:a,fields:'key,title',limit:'1'}),12000);return String(r.docs?.[0]?.key||'').split('/').pop()}
async function inFila(x,f,n=3){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<x.length)await f(x[i++])}))}
async function abbinaMiei(A,vale){const r=au().r,ser=serieDi(A),t=new Set(A.x.flatMap(w=>titoli(A,w).map(TK))),x=miei(A.n).filter(i=>{const b=B(i),v=volume(b.t);return b.g!==Q&&!(v&&ser.has(v.k))&&!r[rk(b)]&&!t.has(TK(b.t))}).slice(0,25);
 await inFila(x,async i=>{if(!vale())return;const b=B(i);try{const k=await operaDi(b.t,b.s||cog(b.a));if(k)r[rk(b)]=k}catch{}})}
async function daGoogle(A,vale){let v=[];for(const da of[1,21]){try{const y=voci(await gscript(`inauthor:"${A.n.replace(/"/g,'')}"`,20,da));v.push(...y);if(y.length<20)break}catch{break}}if(!vale())return;
 v=v.filter(y=>y.t&&autori(y.a).some(a=>stAut(a,A.n)));const m=new Set(A.x.flatMap(w=>titoli(A,w).map(TK))),senza=new Map(),ser=serieDi(A),mt=new Set(miei(A.n).map(i=>TK(B(i).t)));
 for(const y of v){for(const t of[y.t,y.t.split(/[:(]/)[0]])if(y.c&&TK(t))A.g[TK(t)+'|'+y.l]||=y.c.slice(2);if(y.l==='Italiano'&&!mt.has(TK(y.t))&&!m.has(TK(y.t))&&!m.has(TK(y.t.split(/[:(]/)[0]))){const o=volume(y.t);if(!(o&&ser.has(o.k)))senza.set(TK(y.t),y)}}
 // titoli italiani senza riscontro: si cerca a quale opera appartengono; se non si trova restano a parte
 const cg=norm(cog(A.n)),inc=[];await inFila([...senza.values()].slice(0,10),async y=>{if(!vale())return;let k='';try{k=await operaDi(y.t,cg)}catch{}const w=k&&A.x.find(w=>w.k===k);if(w){if(!A.e.Italiano[k]){A.e.Italiano[k]={t:y.t.slice(0,160)};if(!w.l.includes('Italiano'))w.l.push('Italiano')}}else inc.push({t:y.t.slice(0,160),y:+y.y||0})});
 if(vale())A.inc=inc}
// copertine che mancano: una ricerca per titolo, solo per i libri che si vedono. '' = cercata e non trovata
let codaC=[],lavC=0,erC=0;const occhio='IntersectionObserver'in window?new IntersectionObserver(x=>{for(const e of x)if(e.isIntersecting){occhio.unobserve(e.target);codaC.push([na,e.target.dataset.cerca]);if(lavC<2)cercaCopA()}},{root:SC,rootMargin:'200px'}):null;
async function cercaCopA(){lavC++;let fatto=null;while(codaC.length){const[A,id]=codaC.shift();if(A!==na||view!=='N'||erC>2||!navigator.onLine)continue;const x=D?.w.find(w=>w.id===id);if(!x||x.c||x.g)continue;const ch=TK(x.t)+'|'+x.L;if(A.g[ch]!=null)continue;
  try{const v=voci(await gscript(`${qTit(x.t)} ${qAut({a:A.n})}`.trim(),10)).filter(y=>y.c&&(!x.L||y.l===x.L)&&autori(y.a).some(a=>stAut(a,A.n))),y=v.find(y=>TK(y.t)===TK(x.t))||v.find(y=>pariT(y.t,x.t)>1);erC=0;A.g[ch]=y?y.c.slice(2):'';fatto=A;
   if(y&&A===na){x.g=A.g[ch];const c=[...$('nel').querySelectorAll('[data-cerca]')].find(e=>e.dataset.cerca===id)?.querySelector('.cv');if(c)c.outerHTML=vCop(daOpera(x,A.n),'')}}catch{erC++}}
 lavC--;if(fatto&&fatto===na&&!lavC)tieniA(fatto)}

/* ---------- doppioni, lingue e serie ---------- */
const titoli=(A,w)=>[...new Set([w.t,w.o,...Object.values(A.e).map(m=>m[w.k]?.t)].filter(Boolean))];
// una riga per ogni lingua scaricata; le opere che non ne hanno, una riga sola con il titolo dell'archivio
function righeDi(A,w){const x=[];for(const L of w.l){const e=A.e[L]?.[w.k];if(e)x.push({L,t:e.t,c:e.c||(w.l.length<2?w.c:0)});else if(w.l.length<2&&L!=='Altra')x.push({L,t:w.o||w.t,c:w.c})}
 if(!x.length||fa.l==='Altra'&&w.l.includes('Altra'))x.push({L:w.l.length===1||fa.l==='Altra'?w.l.at(-1)==='Altra'||fa.l==='Altra'?'Altra':w.l[0]:'',t:w.o||w.t,c:w.c});return x.map(r=>({...r,id:w.k+'|'+r.L,k:w.k,y:w.y,o:w.o||w.t,l:r.L?[r.L]:w.l,g:r.c?'':A.g[TK(r.t)+'|'+r.L]||''}))}
// serie: almeno 3 numeri diversi con lo stesso titolo, oppure almeno 2 volumi miei
function serieDi(A){const c=new Map(),metti=(t,mio)=>{const v=volume(t);if(!v)return;const s=c.get(v.k)||{k:v.k,s:v.s,n:new Set(),m:new Set()};(mio?s.m:s.n).add(v.n);if(mio)s.s=v.s;c.set(v.k,s)};for(const w of A.x){const v=volume(w.t)?w.t:w.o;if(v)metti(v)}for(const i of miei(A.n))metti(B(i).t,true);
 for(const[k,s]of c)if(new Set([...s.n,...s.m]).size<3&&s.m.size<2)c.delete(k);return c}
function calcola(A){const ser=serieDi(A),mi=miei(A.n),ug=st.ug||{},r=au().r,per=new Map();
 const io=[];for(const i of mi){const b=B(i),v=volume(b.t);if(v&&ser.has(v.k))(ser.get(v.k).ids??=new Map()).set(v.n,[...(ser.get(v.k).ids?.get(v.n)||[]),i]);else io.push({i,b})}
 const diK=new Map(),diT=new Map(),agg=(m,k,o)=>m.set(k,[...(m.get(k)||[]),o]);for(const o of io){const k=r[rk(o.b)];if(k)agg(diK,k,o);agg(diT,TK(o.b.t),o)}
 const mioDi=w=>io.filter(o=>diK.get(w.k)?.includes(o)||titoli(A,w).some(t=>diT.get(TK(t))?.includes(o)));
 const man=[],out=[],tutte=[],serA=w=>{for(const t of titoli(A,w)){const v=volume(t);if(v&&ser.has(v.k))return v;if(ser.has(norm(t)))return{k:norm(t)}}};
 for(const w of A.x){const v=serA(w);if(v){const s=ser.get(v.k);if(v.n!=null){(s.w??=new Map());const p=s.w.get(v.n);if(!p)s.w.set(v.n,{...w,l:[...w.l]});else{p.l=uniq([...p.l,...w.l]);p.c||=w.c}if(w.y&&!(s.y<=w.y))s.y=w.y}continue}
  const mm=mioDi(w);for(const o of mm)if(w.y&&!(o.y<=w.y))o.y=w.y;for(const x of righeDi(A,w))tutte.push({...x,mm})}
 for(const x of tutte){const u=ug[x.id]||ug[x.k];if(u){const d=u.slice(2),o=u.startsWith('b:')?B(d):u.startsWith('w:')&&tutte.find(w=>w!==x&&(w.id===d||w.k===d));if(o){man.push({w:x,o});continue}}
  if(x.mm.some(o=>inL(o.b,x.L)))continue;
  // stesso titolo nella stessa lingua: resta una riga sola
  const ch=TK(x.t)+'|'+x.L,c=per.get(ch);if(c){if(x.y&&!(c.y<=x.y))c.y=x.y;if(!c.c&&x.c)c.c=x.c;c.g||=x.g;continue}per.set(ch,x);out.push(x)}
 return{io,ser:[...ser.values()],man,w:out}}
// un libro che non ho, nella forma usata da Consigli e Aggiungi
function daOpera(w,n){const L=['Italiano','Inglese','Giapponese'],bg=COL[w.t.length%COL.length],cop=w.c?'o:'+w.c:w.g?'g:'+w.g:'';return{t:w.t,a:n,s:cog(n),g:Q,l:L.find(x=>w.l?.includes(x))||(w.l?.length?'Altra':'?'),bg,fg:chiaro(bg)?'#17181a':'#ffffff',ok:'Open Library',...(w.k?{w:w.k}:{}),...(w.L?{lg:w.L}:{}),...(w.y?{y:w.y}:{}),...(cop?{cop}:{})}}
const stessaInt=(o,c)=>o.w&&c.w?o.w===c.w&&(o.lg||o.l)===(c.lg||c.l):uguale(o,c);
const interessa=c=>(st.des||[]).some(o=>stessaInt(o,c));
// un volume vale per il titolo, in qualunque lingua
function volInt(s,n){const w=s.w?.get(n);const{w:_,lg,...o}=daOpera(w||{t:s.s},na.n);return{...o,t:s.s+' '+n}}

// lingue dei miei libri: si parte da queste, le altre si scelgono nel filtro
const mieLin=()=>uniq(all().map(i=>B(i).l)).filter(l=>l&&l!=='?'&&l!=='Altra');
/* ---------- disegno ---------- */
let D=null;
// un ridisegno mentre il dito è sull'elenco farebbe perdere il tocco: aspetta che si alzi
let dito=false,attesa=false,tDito;{const E=$('nel'),su=()=>{clearTimeout(tDito);tDito=setTimeout(()=>{dito=false;if(attesa&&view==='N')disFermo();attesa=false},350)};
 E.addEventListener('touchstart',()=>{clearTimeout(tDito);dito=true},{passive:true});E.addEventListener('touchend',su,{passive:true});E.addEventListener('touchcancel',su,{passive:true})}
function disAut(forza){if(!na)return;if(dito&&!forza){attesa=true;return}attesa=false;const A=na;D=calcola(A);const{io,ser,w,man}=D;$('nno').textContent=A.n;
 const nM=ser.reduce((a,s)=>a+[...(s.ids?.values()||[])].flat().length,0),h=io.length+nM,manca=s=>[...(s.w?.keys()||[])].filter(n=>!s.ids?.has(n)),mv=ser.reduce((a,s)=>a+manca(s).length,0),
  ML=mieLin(),okW=x=>!fa.l||(fa.l==='*'?ML.includes(x.L)||interessa(daOpera(x,A.n)):x.L===fa.l),wv=w.filter(okW),Dw=w.filter(x=>interessa(daOpera(x,A.n))),Ds=ser.reduce((a,s)=>a+manca(s).filter(n=>interessa(volInt(s,n))).length,0);
 $('nst').innerHTML=(A.cer?`<p>${esc(A.cer)}</p>`:'')+(A.err?`<p>${esc(A.err)}</p>`:'')+(!A.cer&&A.x.length?`<p>Elenco di Open Library${A.q?' del '+new Date(A.q).toLocaleDateString('it-IT'):''}: può non essere completo.${A.tot>MAXA?` Letti i primi ${MAXA} su ${A.tot}.`:''}${A.monco?' Una parte non è arrivata: tocca «Aggiorna elenco».':''}</p>`:!A.cer&&!A.err&&A.q?'<p>Nessun altro libro trovato con questo nome.</p>':'');
 $('nfi').innerHTML=[['','Tutti',h+wv.length+mv],['h','Ce l’ho',h],['m','Non ce l’ho',wv.length+mv],['d','Mi interessa',Dw.length+Ds]].map(([k,t,n])=>`<button data-nf="${k}" aria-pressed="${fa.f===k}">${t}<br>${n}</button>`).join('');
 const lin=uniq([...io.map(o=>o.b.l),...A.x.flatMap(x=>x.l)]).filter(x=>x&&x!=='?').sort(nat);if(fa.l&&fa.l!=='*'&&!lin.includes(fa.l))fa.l='*';$('nli').innerHTML='<option value="*">Quelle dei miei libri</option><option value="">Tutte</option>'+lin.map(x=>`<option value="${esc(x)}">${x==='Altra'?'Altre lingue':esc(x)}</option>`).join('');$('nli').value=fa.l;$('nor').value=fa.o;$('nle').value=fa.le;
 const okL=b=>!fa.le||(fa.le==='N'?!iniz(b):b.st===fa.le),okG=l=>!fa.l||fa.l==='*'||l.includes(fa.l);
 const ord=(t,y,v)=>(a,b)=>fa.o==='t'?nat(t(a),t(b)):fa.o==='s'?v(b)-v(a)||nat(t(a),t(b)):(fa.o==='r'?(y(b)||0)-(y(a)||0):(y(a)||9999)-(y(b)||9999))||nat(t(a),t(b));
 const mie=fa.f===''||fa.f==='h'?io.filter(o=>okL(o.b)&&okG([o.b.l])).sort(ord(o=>o.b.t,o=>o.y,o=>haV(o.b)?o.b.v:-1)):[];
 const non=fa.le||fa.f==='h'?[]:(fa.f==='d'?Dw:w).filter(okW).sort(ord(x=>x.t,x=>x.y,()=>0));
 // con il filtro di lingua le serie si vedono per i volumi miei in quella lingua
 const sr=ser.map(s=>({s,m:[...(s.ids||[])].filter(([,x])=>x.some(i=>okL(B(i))&&okG([B(i).l]))).map(([n])=>n),no:fa.le||fa.f==='h'?[]:manca(s).filter(n=>okG(s.w.get(n).l)&&(fa.f!=='d'||interessa(volInt(s,n))))})).map(o=>({...o,m:fa.f==='m'||fa.f==='d'?[]:o.m})).filter(o=>o.m.length||o.no.length).sort((a,b)=>b.m.length-a.m.length||b.no.length-a.no.length);
 const riga=({i,b,y})=>`<div class="ir" style="display:flex;border-bottom:1px solid var(--line)"><button class="it" data-b="${esc(i)}">${mini(i)}<span><b>${esc(b.t)}</b><span class="small">${esc([y,STATI[b.st]||'Non letto',haV(b)&&nst(b.v)].filter(Boolean).join(', '))}</span></span></button></div>`;
 const num=x=>[...x].sort((a,b)=>a-b),serie1=({s,m,no})=>{const ap=aperte.has(s.k),mm=num(m),nn=num(no);return`<div style="border-bottom:1px solid var(--line);padding:12px 0"><b>${esc(s.s)}</b><p class="small" style="margin:0 0 6px">${[mm.length&&`Ne hai ${mm.length}: ${mm.slice(0,30).join(', ')}${mm.length>30?'…':''}`,nn.length&&`${fa.f==='d'?'Ti interessano':'Non hai'} ${nn.length===1?'1 volume':nn.length+' volumi'}`].filter(Boolean).join('. ')}.</p><button data-nsr="${esc(s.k)}" aria-expanded="${ap}">${ap?'Chiudi':'Vedi i volumi'}</button>${ap?`<p class="small" style="margin:8px 0 0">${mm.length?'Neri: ce li hai, toccali per la scheda. ':''}${nn.length?'Bianchi: toccali se ti interessano, diventano rossi.':''}</p><div class="nvo">${num([...mm,...nn]).map(n=>{const mio=m.includes(n),x=!mio&&interessa(volInt(s,n));return mio?`<button class="mio" data-b="${esc(s.ids.get(n)[0])}" aria-label="${esc(s.s)} ${n}, ce l’hai">${n}</button>`:`<button class="${x?'int':''}" data-nvi="${esc(s.k)}|${n}" aria-pressed="${x}" aria-label="${esc(s.s)} ${n}, mi interessa" style="${x?'background:#fff;color:var(--red)':''}">${n}</button>`}).join('')}</div>`:''}</div>`};
 const carta=x=>{const c=daOpera(x,A.n),h=x.mm.find(o=>!inL(o.b,x.L)),L=x.L?[x.L==='Altra'?'Altra lingua':x.L]:x.l.length?x.l.map(y=>y==='Altra'?'altre':y):['lingua non indicata'],man=!c.cop&&A.g[TK(x.t)+'|'+x.L]==null&&A.q;return`<div class="cns" ${man?`data-cerca="${esc(x.id)}"`:''}><button class="xc" data-nw="x" data-k="${esc(x.id)}" aria-label="Scheda di ${esc(x.t)}">${vCop(c,'')}</button><div><h3><button class="xt" data-nw="x" data-k="${esc(x.id)}">${esc(x.t)}</button></h3><p class="small">${esc([L.slice(0,4).join(', '),x.y&&'prima uscita '+x.y].filter(Boolean).join(', '))}${TK(x.o)!==TK(x.t)?`<br>Altro titolo: ${esc(x.o)}`:''}${h?`<br><b>Ce l’hai in ${esc(h.b.l==='Altra'?'altra lingua':h.b.l.toLowerCase())}</b>`:''}</p><div class="tre"><button data-nw="si" data-k="${esc(x.id)}" aria-pressed="${interessa(c)}">Mi interessa</button><button data-nw="ho" data-k="${esc(x.id)}">Ce l’ho già</button><button data-nw="un" data-k="${esc(x.id)}">È lo stesso libro</button></div></div></div>`};
 const tit=(t,n)=>`<h2 style="border-bottom:2px solid var(--ink);padding-bottom:4px;display:flex;justify-content:space-between;margin-bottom:0"><span>${t}</span><span>${n}</span></h2>`;
 const inc=fa.f===''||fa.f==='m'?fa.le?[]:A.inc.filter(x=>!w.some(y=>TK(y.t)===TK(x.t))&&!miei(A.n).some(i=>TK(B(i).t)===TK(x.t))):[];
 $('nel').innerHTML=(sr.length?tit('Serie',sr.length)+sr.map(serie1).join(''):'')+(mie.length?tit(sr.length?'Altri che hai':'Ce li hai',mie.length)+mie.map(riga).join(''):'')+(non.length?tit(fa.f==='d'?'Ti interessano':'Non li hai',non.length)+non.slice(0,nmax).map(carta).join('')+(non.length>nmax?`<button id="npi" style="width:100%;margin-top:12px">Mostra altri ${Math.min(40,non.length-nmax)}</button>`:''):'')+(fa.l==='*'&&non.length+mie.length+sr.length&&fa.f!=='h'&&fa.f!=='d'&&!fa.le&&w.length>wv.length?`<button id="nal" style="width:100%;margin-top:12px">${w.length-wv.length===1?'1 nascosto':w.length-wv.length+' nascosti'}: altre lingue o lingua non indicata. Mostra</button>`:'')+(sr.length+mie.length+non.length?'':`<p style="margin-top:18px">${A.cer?'':fa.f==='d'?'Ancora nessuno. Tocca «Mi interessa» su un libro.':'Nessun libro con questi filtri.'}</p>`)+
  (inc.length?`<details style="margin-top:18px"><summary>Forse doppioni (${inc.length})</summary><p class="small">Titoli italiani trovati solo su Google Libri: non so a quale libro corrispondono.</p><ul>${inc.map(x=>`<li>${esc(x.t)}${x.y?', '+x.y:''}</li>`).join('')}</ul></details>`:'')+
  (man.length?`<details style="margin-top:10px"><summary>Uniti da te (${man.length})</summary>${man.map(({w,o})=>`<div class="ri"><span><b>${esc(w.t)}</b><span class="small">${w.L?esc(w.L)+'. ':''}Uguale a: ${esc(o.t)}</span></span><button data-nw="se" data-k="${esc(w.id)}">Separa</button></div>`).join('')}</details>`:'');
 if(occhio){occhio.disconnect();$('nel').querySelectorAll('[data-cerca]').forEach(e=>occhio.observe(e))}}
const disFermo=()=>{const y=SC.scrollTop,ap=[...$('nel').querySelectorAll('details')].map(d=>d.open);disAut(true);$('nel').querySelectorAll('details').forEach((d,i)=>d.open=!!ap[i]);SC.scrollTo(0,y)};
$('nfi').onclick=e=>{const b=e.target.closest('[data-nf]');if(!b)return;fa.f=b.dataset.nf;if('md'.includes(fa.f)&&fa.f)fa.le='';nmax=40;disFermo()};
for(const[i,k]of[['nor','o'],['nli','l'],['nle','le']])$(i).onchange=()=>{fa[k]=$(i).value;nmax=40;disFermo();if(i==='nli')cambiaLin(fa.l)};
function scambiaInt(c){st.des??=[];const i=st.des.findIndex(o=>stessaInt(o,c));i<0?st.des.unshift(c):st.des.splice(i,1);save();if(view==='N')disFermo();else{const y=SC.scrollTop;refresh();SC.scrollTo(0,y)}if(i<0)toast('Aggiunto a «Mi interessano», in Consigli')}
$('nel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.b){e.stopPropagation();return dettagli(d.b)}if(b.id==='npi'){nmax+=40;return disFermo()}
 if(b.id==='nal'){fa.l='';nmax=40;return disFermo()}
 if(d.nsr!=null){aperte.has(d.nsr)?aperte.delete(d.nsr):aperte.add(d.nsr);return disFermo()}
 if(d.nvi){const j=d.nvi.lastIndexOf('|'),s=D.ser.find(s=>s.k===d.nvi.slice(0,j));return s&&scambiaInt(volInt(s,+d.nvi.slice(j+1)))}
 if(!d.nw)return;if(d.nw==='se'){delete st.ug[d.k];delete st.ug[d.k.split('|')[0]];save();return disFermo()}
 const x=D.w.find(w=>w.id===d.k);if(!x)return;if(d.nw==='x')return schedaX(daOpera(x,na.n),x);if(d.nw==='si')return scambiaInt(daOpera(x,na.n));if(d.nw==='un')return apriUnisci(x);
 hoGia(daOpera(x,na.n))};
function hoGia(c){const{t,a,s,g,gg,cop,l}=c;qui=pb=null;if(c.w){au().r[norm(s)+'|'+serrato(t)]=c.w;salvaAu()}apri({t,a,s,g,...(gg?{gg}:{}),...(cop?{cop}:{}),l:!l||l==='?'?'Italiano':l})}

/* ---------- scheda di un libro che non ho ---------- */
// c: il libro, nella forma di Consigli; x: la riga della pagina autore, se si arriva da lì
let xs=null;const datiX=new Map(),testo=h=>new DOMParser().parseFromString(String(h||''),'text/html').body.textContent.replace(/<\/?[a-z][^>]*>/gi,'').trim();
async function cercaX(c){const ch=[TK(c.t),c.s,c.lg||c.l].join('|');if(datiX.has(ch))return datiX.get(ch);const L=c.lg||(c.l==='?'?'':c.l),j=await gscript(`${qTit(c.t)} ${qAut(c)}`.trim(),20),v=k=>e=>(e[k]||[]).map(x=>String(x.$t||'').trim());
 const x=(j?.feed?.entry||[]).map(e=>{const l=v('dc$language')(e)[0]||'',t=v('dc$title')(e);return{t:t[0]||'',tt:t.join(': '),a:v('dc$creator')(e).join(', '),l:LG2[l.slice(0,2)]||'Altra',d:testo(v('dc$description')(e)[0]),ed:v('dc$publisher')(e)[0]||'',pg:+(v('dc$format')(e).join(' ').match(/(\d+) pages/)?.[1]||0),isbn:v('dc$identifier')(e).map(x=>x.replace('ISBN:','')).find(okEan)||'',y:(v('dc$date')(e)[0]||'').slice(0,4),c:copG(e)}})
  .filter(y=>autori(y.a).some(a=>stAut(a,autori(c.a)[0]||c.a))&&(!L||y.l===L)&&(TK(y.t)===TK(c.t)||pariT(y.tt,c.t)>1));
 const p=y=>(y.c&&y.c===c.cop?8:0)+(y.d?4:0)+(TK(y.t)===TK(c.t)?2:0)+(y.pg?1:0);x.sort((a,b)=>p(b)-p(a));const r=x[0]||null;datiX.set(ch,r);return r}
function disX(r,msg){const{c,x}=xs;$('xl').innerHTML=[['Lingua',c.lg||(c.l==='?'?'':c.l)],['Uscita',c.y],['Editore',r?.ed&&r.ed+(r.y?', '+r.y:'')],['Pagine',r?.pg],['ISBN',r?.isbn],['Titolo principale',x&&TK(x.o)!==TK(x.t)?x.o:''],['Generi',c.g!==Q?gen(c).join(', '):'']].filter(y=>y[1]).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
 $('xd').innerHTML=msg?`<p class="small">${esc(msg)}</p>`:r?.d?`<h2>Trama</h2><p>${esc(r.d)}</p><p class="small">Da Google Libri, può essere solo un estratto.</p>`:`<p class="small">${r?'Trama non disponibile.':'Google Libri non ha altri dati su questa edizione.'}</p>`;
 if(!c.cop&&r?.c)$('xc').innerHTML=vCop({...c,cop:r.c},'')}
const intX=()=>$('xsi').setAttribute('aria-pressed',interessa(xs.c));
async function schedaX(c,x=null){const io=xs={c,x};$('xt').textContent=c.t;$('xa').innerHTML=autori(c.a).map(n=>tastoA(n)).join('');$('xs').textContent=x?.mm.length?'Ce l’hai in un’altra lingua':c.m||'';$('xc').innerHTML=vCop(c,'');$('xf').href=urlFel(c);$('xf').hidden=!x&&!c.w;$('xun').hidden=!x;intX();disX(null,navigator.onLine?'Cerco trama e dettagli…':'Sei senza internet: trama e dettagli non disponibili.');if(!$('dxx').open)$('dxx').showModal();$('dxx').scrollTop=0;
 if(!navigator.onLine)return;try{const r=await cercaX(c);if(xs===io)disX(r)}catch{if(xs===io)disX(null,'Google Libri non risponde. Riapri la scheda per riprovare.')}}
$('dxx').addEventListener('close',()=>xs=null);$('xx').onclick=()=>$('dxx').close();$('xsi').onclick=()=>{scambiaInt(xs.c);intX()};
$('xho').onclick=()=>{const c=xs.c;$('dxx').close();hoGia(c)};$('xun').onclick=()=>{const x=xs.x;$('dxx').close();apriUnisci(x)};
// «è lo stesso libro»: l'altro titolo, tra i miei e tra quelli che non ho
let un=null;function apriUnisci(x){un=x;$('unp').textContent=`«${x.t}» è uguale a quale di questi?`;const r=(k,t,s)=>`<button class="it" data-un="${esc(k)}"><span><b>${esc(t)}</b><span class="small">${esc(s)}</span></span></button>`;
 $('unl').innerHTML=D.io.map(o=>r('b:'+o.i,o.b.t,'Ce l’hai')).join('')+D.w.filter(w=>w.id!==x.id).sort((a,b)=>nat(a.t,b.t)).map(w=>r('w:'+w.id,w.t,[w.L,w.y].filter(Boolean).join(', ')||'Non ce l’hai')).join('')||'<p>Nessun altro libro di questo autore.</p>';$('dun').showModal();$('dun').scrollTop=0}
$('unx').onclick=()=>$('dun').close();
$('unl').onclick=e=>{const v=e.target.closest('[data-un]')?.dataset.un;if(!v)return;const k=un.id,t=un.t,lg=un.L;st.ug??={};const pr={...st.ug};
 // chi era già unito a questo passa al nuovo
 for(const z in st.ug)if(st.ug[z]==='w:'+k)st.ug[z]=v;st.ug[k]=v;const des=st.des;if(v[0]==='b'&&des)st.des=des.filter(o=>!(o.w===un.k&&(o.lg||o.l)===lg));save();$('dun').close();disFermo();toast(`«${t}» unito`,null,[['Annulla',()=>{st.ug=pr;if(des)st.des=des;save();disFermo()}]])};
