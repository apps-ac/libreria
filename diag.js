'use strict';
/* Registro per capire i blocchi. Non cambia il comportamento dell'app.
   Un processo a parte (worker) scrive nel telefono e si accorge se il programma principale si ferma.
   Annota tocchi, tastiera, finestre e funzioni: mai titoli, testi o chiave. */
(()=>{
const LAV=`let db,coda=[],ult=Date.now(),fermo=0,ses='',n=0,cosa='';
const apri=new Promise(ok=>{const r=indexedDB.open('la-mia-libreria-diagnosi',1);r.onupgradeneeded=()=>r.result.createObjectStore('r',{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)});
async function scrivi(){if(!coda.length)return;const c=coda;coda=[];const d=await apri;if(!d)return;const t=d.transaction('r','readwrite'),s=t.objectStore('r');for(const x of c)s.add(x);if((n+=c.length)>300){n=0;const k=s.count();k.onsuccess=()=>{let via=k.result-1500;if(via>0)s.openCursor().onsuccess=e=>{const q=e.target.result;if(q&&via-->0){q.delete();q.continue()}}}}}
const nota=(t,x)=>{coda.push({s:ses,t,x})};
onmessage=e=>{const m=e.data;if(m.ses){ses=m.ses;return}ult=Date.now();if(fermo){nota(ult,'PROGRAMMA RIPARTITO dopo '+((ult-fermo)/1000).toFixed(1)+' s');fermo=0}if(m.b){if(m.v===false)dorme=true;return}dorme=false;ue=Date.now();zit=0;cosa=m.x;nota(m.t,m.x);if(coda.length>=8)scrivi()};
let dorme=false,ue=Date.now(),zit=0,giro=Date.now(),batt=0;
setInterval(()=>{const o=Date.now();if(o-giro>3000)ult=ue=o;giro=o;if(!dorme&&!fermo&&o-ult>1800){fermo=ult;nota(ult,'PROGRAMMA FERMO. Ultima cosa: '+cosa)}if(!dorme&&!fermo&&zit<12&&o-ue>5000*(zit+1)){zit++;nota(o,'programma vivo, ma nessun tocco da '+zit*5+' s')}if(fermo&&++batt%10===0)nota(o,'ancora fermo da '+((o-fermo)/1000).toFixed(0)+' s');scrivi()},500);`;
let W=null;try{W=new Worker(URL.createObjectURL(new Blob([LAV],{type:'text/javascript'})))}catch{}
const ses=Date.now().toString(36),$i=i=>document.getElementById(i);W?.postMessage({ses});
const dico=x=>W?.postMessage({t:Date.now(),x});
// nome di un elemento senza testo
const nome=e=>{if(!e||!e.tagName)return'nulla';const p=e.closest?.('[id]');return e.tagName.toLowerCase()+(e.id?'#'+e.id:(e.classList?.[0]?'.'+e.classList[0]:'')+(p?' in #'+p.id:''))};
const stato=()=>{const V=visualViewport,M=document.querySelector('main');return`[fin:${[...document.querySelectorAll('dialog[open]')].map(d=>d.id+(d.getClientRects().length?'':'(invisibile)')).join('+')||'-'} att:${nome(document.activeElement)} alt:${innerHeight}/${V?Math.round(V.height)+'+'+Math.round(V.offsetTop):'?'} pag:${Math.round(scrollY)} scorr:${Math.round(M?.scrollTop||0)}/${M?.scrollHeight||0} vista:${typeof view==='string'?view:'?'} el:${document.getElementsByTagName('*').length} img:${document.images.length} rim:${rimisure}]`};
dico(`AVVIO ${VERSIONE} ${navigator.userAgent.match(/OS [\d_]+|Android [\d.]+/)?.[0]||''} ${matchMedia('(display-mode: standalone)').matches?'da Home':'da browser'} libri:${all().length} dorsi:${Object.keys(IMG).length} ${stato()}`);
const su=(t,f,o)=>addEventListener(t,f,{capture:true,passive:true,...o});
// tocchi: dove arrivano e cosa c'è davvero in quel punto
su('touchstart',e=>{const q=e.touches[0],v=q&&document.elementFromPoint(q.clientX,q.clientY);dico(`tocco ${Math.round(q?.clientX)},${Math.round(q?.clientY)} su ${nome(e.target)}${v!==e.target?' MA SOTTO C’È '+nome(v):''} ${stato()}`)});
su('touchend',()=>dico('dito su'));su('touchcancel',()=>dico('tocco annullato dal telefono'));
if(!('ontouchstart'in window))su('pointerdown',e=>dico(`tocco su ${nome(e.target)} ${stato()}`));
for(const t of['click','submit','change'])su(t,e=>{dico(`${t} ${nome(e.target)}`);setTimeout(()=>dico(`fine ${t} ${nome(e.target)} ${stato()}`),0)});
su('focusin',e=>dico('campo attivo '+nome(e.target)));su('focusout',e=>dico('campo lasciato '+nome(e.target)));
su('input',e=>dico('scrive in '+nome(e.target)));su('close',e=>dico('chiusa finestra '+nome(e.target)+' '+stato()));
let us=0;su('scroll',e=>{const o=Date.now();if(o-us>700){us=o;dico('scorre '+nome(e.target===document?document.documentElement:e.target)+' '+Math.round(e.target.scrollTop??scrollY))}});
visualViewport?.addEventListener('resize',()=>dico('schermo cambia '+stato()));addEventListener('resize',()=>dico('finestra cambia '+stato()));
su('error',e=>{if(e.message)dico('ERRORE '+String(e.message).slice(0,200)+' '+(e.filename||'').split('/').pop()+':'+e.lineno)});su('unhandledrejection',e=>dico('ERRORE '+String(e.reason?.message||e.reason).slice(0,200)));
document.addEventListener('visibilitychange',()=>{dico(document.hidden?'app in secondo piano':'app in primo piano');W?.postMessage({b:1,v:!document.hidden})});addEventListener('pagehide',()=>dico('pagina chiusa'));
// rimisurazione dopo la tastiera (app.js): nasconde la pagina per un istante
new MutationObserver(m=>dico('RIMISURA pagina nascosta e rimessa, campo attivo '+nome(document.activeElement))).observe(document.body,{attributes:true,attributeFilter:['style']});
// battito: se manca, il programma principale è fermo
setInterval(()=>{if(!document.hidden)W?.postMessage({b:1})},400);
// funzioni principali: inizio e durata
for(const f of['list','elenco','ripiano','draw','dettagli','scheda','save','apriGen','disGen','apriCop','cercaCop','disCop','rivedi','apriBz','bzSalva','salvaFoto','toast','go','trova']){const o=window[f];if(typeof o!=='function')continue;window[f]=function(...a){const t=performance.now();if(f!=='trova')dico('> '+f);const r=o.apply(this,a),d=Math.round(performance.now()-t);if(f!=='trova'||d>100)dico(`< ${f} ${d} ms`);return r}}
for(const[k,p]of[['showModal','apre finestra '],['close','chiude finestra ']]){const o=HTMLDialogElement.prototype[k];HTMLDialogElement.prototype[k]=function(...a){dico(p+this.id);return o.apply(this,a)}}
// lettura del registro
const leggi=()=>new Promise(ok=>{const r=indexedDB.open('la-mia-libreria-diagnosi',1);r.onupgradeneeded=()=>r.result.createObjectStore('r',{autoIncrement:true});r.onerror=()=>ok([]);r.onsuccess=()=>{const q=r.result.transaction('r').objectStore('r').getAll();q.onsuccess=()=>{ok(q.result);r.result.close()};q.onerror=()=>ok([])}});
const ora=t=>new Date(t).toLocaleTimeString('it-IT')+'.'+String(t%1000).padStart(3,'0');
async function testo(){const x=(await leggi()).sort((a,b)=>a.t-b.t),g=[];for(const r of x){if(g.at(-1)?.s!==r.s)g.push({s:r.s,r:[]});g.at(-1).r.push(r)}
 // le ultime 3 aperture, 260 righe per quella precedente
 return'Diagnosi La mia libreria '+VERSIONE+'\n'+g.slice(-3).map((a,i,v)=>`\n=== apertura ${ora(a.r[0].t)}${a.s===ses?' (questa)':''}\n`+a.r.slice(a.s===ses?-40:i===v.length-2?-260:-120).map(r=>ora(r.t)+' '+r.x).join('\n')).join('\n')}
window.diagnosi=testo;
$i('dgc').onclick=async()=>{const t=await testo(),f=new File([t],'libreria-diagnosi.txt',{type:'text/plain'});if(navigator.canShare?.({files:[f]})){try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(t);toast('Diagnosi copiata: incollala in chat')}catch{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}};
})();
