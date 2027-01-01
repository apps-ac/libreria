'use strict';
const VERSIONE='1.0.0',KEY='la-mia-libreria-v1';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const M='Manga',Q='Da controllare',GEN=['Narrativa','Classici','Saggi, viaggi e sport','Ragazzi','Fantasy','Horror','Gialli e thriller','Fantascienza','Poesia e teatro','Arte e cucina','Fumetti',M,Q];
const COL=['#b3262d','#1f6c6c','#dba63c','#3a3a8c','#2f9160','#dc6a2c','#2680c2','#6f2a24','#a82a78','#3e5a54'];

/* ---------- dati ---------- */
let st={libri:{},mobili:[],lotti:[],old:null};
try{const o=JSON.parse(localStorage.getItem(KEY));if(valido(o))st=o}catch{}
function valido(o){return o&&o.libri&&Array.isArray(o.mobili)&&o.mobili.every(m=>m.id&&Array.isArray(m.rip)&&m.rip.flat().every(i=>o.libri[i]))}
for(const L of LOTTI){if(st.lotti.includes(L.id))continue;
 let m=st.mobili.find(x=>x.nome===L.mobile);if(!m){m={id:'m-'+L.id,nome:L.mobile,rip:[]};st.mobili.push(m)}
 L.ripiani.forEach((r,k)=>{const n=k+(L.da||0);while(m.rip.length<=n)m.rip.push([]);r.forEach(b=>{if(st.libri[b.id])return;const{id,...o}=b;st.libri[id]=o;m.rip[n].push(id)})});st.lotti.push(L.id)}
const B=i=>st.libri[i];
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch{toast('Salvataggio non riuscito: memoria piena o bloccata')}}
save();navigator.storage?.persist?.().catch(()=>{});
let tt;function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3500)}

let cur=st.mobili[0].id,mode='now',crit='genere',on=[],view='S';
const mob=()=>st.mobili.find(m=>m.id===cur)||st.mobili[0],all=()=>st.mobili.flatMap(m=>m.rip.flat()),W=x=>x.reduce((n,i)=>n+B(i).w,0);
const uniq=x=>[...new Set(x)],nat=(a,b)=>a.localeCompare(b,'it',{numeric:true});
const cog=a=>(a||'').split(',')[0].trim().split(' ').at(-1)||'';
const cmp=(a,b)=>{a=B(a);b=B(b);return nat(a.s,b.s)||nat(a.a,b.a)||(a.o??99)-(b.o??99)||nat(a.t,b.t)};
function where(i){for(const m of st.mobili)for(let k=0;k<m.rip.length;k++){const n=m.rip[k].indexOf(i);if(n>=0)return{m,k,n}}}
const posto=w=>(st.mobili.length>1?w.m.nome+', ripiano ':'Ripiano ')+(w.k+1);

/* ---------- consiglio ---------- */
function suggest(){const rip=mob().rip,ids=rip.flat().filter(i=>B(i).g!==Q),ql=rip.map(x=>x.filter(i=>B(i).g===Q));
 const LG=['Inglese','Italiano','Giapponese','Altra','?'],gr=i=>{const b=B(i);return b.g===M?99:crit==='genere'?GEN.indexOf(b.g):crit==='lingua'?LG.indexOf(b.l):0};
 const seq=ids.sort((a,b)=>gr(a)-gr(b)||cmp(a,b)),out=rip.map(()=>[]),N=rip.length,T=W(seq);
 const cum=[0];seq.forEach(i=>cum.push(cum.at(-1)+B(i).w));
 let from=0;for(let k=0;k<N;k++){let to=seq.length;if(k<N-1){const goal=T*(k+1)/N;let best=from,bd=1e9;
   for(let j=from;j<=seq.length;j++){const edge=j>0&&j<seq.length&&gr(seq[j-1])!==gr(seq[j]);const d=Math.abs(cum[j]-goal)-(edge?T/N*.14:0);if(d<bd){bd=d;best=j}}to=best}
  out[k]=[...seq.slice(from,to),...ql[k]];from=to}
 return out}
function label(x){if(mode==='now')return'';const y=x.filter(i=>B(i).g!==Q);if(!y.length)return'';if(crit==='genere'||y.every(i=>B(i).g===M))return uniq(y.map(i=>B(i).g)).join(', ');if(crit==='lingua')return uniq(y.map(i=>B(i).l)).join(', poi ');return'da '+B(y[0]).s+' a '+B(y.at(-1)).s}

/* ---------- scaffale ---------- */
function spina(i){const b=B(i),n=b.t.match(/^(.+?) (\d+)$/);return`<button class="sp${on.includes(i)?' on':''}" data-b="${esc(i)}" style="width:${Math.max(26,b.w*.52)}px;height:${b.h*2}px;background:${esc(b.bg)};color:${esc(b.fg)}" aria-label="${esc(b.t+', '+b.a)}"><b>${esc(n?n[1]:b.t)}</b>${n?`<em>${n[2]}</em>`:b.w>48&&b.a?`<i>${esc(b.a)}</i>`:''}</button>`}
function draw(){const m=mob(),p=mode==='now'?m.rip:suggest(),old=[...document.querySelectorAll('.books')].map(e=>e.scrollLeft),a=all(),un=a.filter(i=>B(i).g===Q).length;
 $('tot').textContent=`${a.length} libri${un?`, ${un} da controllare`:''}`;
 $('mob').hidden=st.mobili.length<2;$('mob').innerHTML=st.mobili.map(x=>`<button data-k="${esc(x.id)}" aria-pressed="${x===m}">${esc(x.nome)}</button>`).join('');
 document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode));document.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===crit));
 const sug=mode==='sug';$('mode').hidden=$('why').hidden=on.length>0;$('tutti').hidden=!on.length;$('crit').hidden=$('ok').hidden=$('mosse').hidden=!sug;$('undo').hidden=sug||!st.old||st.old.id!==m.id;
 if(sug){const mv=[];p.forEach((x,k)=>x.forEach(i=>{const f=m.rip.findIndex(r=>r.includes(i));if(f!==k)mv.push([i,f,k])}));
  $('mt').textContent=mv.length===1?'1 libro cambia ripiano':mv.length+' libri cambiano ripiano';$('ml').innerHTML=mv.map(([i,f,k])=>`<li>${esc(B(i).t)}: dal ${f+1} al ${k+1}</li>`).join('')||'<li>Nessuno spostamento tra ripiani</li>'}
 $('why').textContent=sug?'Dentro ogni gruppo: autore A–Z, serie in ordine. Spazio stimato dalla foto.':'Tocca un libro per correggerlo o spostarlo.';
 $('lib').innerHTML=p.map((x,k)=>{const l=label(x),no=on.length&&!x.some(i=>on.includes(i))?' hidden':'';return`<div class="books${on.length?' dim':''}"${no}>${x.map(spina).join('')||'<span class="empty">Ripiano vuoto</span>'}</div><div class="board"${no}><div class="in"><span>Ripiano ${k+1}${l?': '+esc(l):''}</span><span>${sug?'pieno al '+Math.round(W(x)/1512*100)+'%':x.length===1?'1 libro':x.length+' libri'}</span></div></div>`}).join('');
 document.querySelectorAll('.books').forEach((e,k)=>e.scrollLeft=old[k]||0)}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const STOP=new Set('dov dove e sono sta stanno il lo la i gli le l un una di del dello della dei degli delle d a da in che ho ce c mi sai dire trova cerca trovo libro libri volume volumi numero n messo mio miei the of and'.split(' '));
function find(q){const t=norm(q).split(' ').filter(Boolean);let k=t.filter(x=>!STOP.has(x));if(!k.length)k=t;if(!k.length)return[];
 const sc=all().map(i=>{const b=B(i),h=norm(b.t+' '+b.a+' '+b.g).split(' ');return[i,k.filter(x=>h.some(y=>x.length<3||/^\d+$/.test(x)?y===x:y.startsWith(x))).length]}),best=Math.max(0,...sc.map(x=>x[1]));
 return best&&best>=k.length/2?sc.filter(x=>x[1]===best).map(x=>x[0]):[]}
function near(i){const{m,k,n}=where(i),x=m.rip[k],l=x[n-1],r=x[n+1],q=j=>'«'+B(j).t+'»';return l&&r?`tra ${q(l)} e ${q(r)}`:l?`ultimo, dopo ${q(l)}`:r?`primo, prima di ${q(r)}`:'da solo'}
function show(x){on=[].concat(x);cur=where(on[0]).m.id;mode='now';draw();const e=document.querySelector('.sp.on');if(!e)return;const c=e.parentElement;c.scrollLeft=e.offsetLeft-c.offsetLeft-c.clientWidth/2+e.offsetWidth/2;scrollTo(0,0)}
function clear(){on=[];$('ans').innerHTML='';$('q').value=''}
function ask(q){$('q').value=q;on=[];if(!norm(q)){$('ans').innerHTML='';return draw()}const h=find(q);
 if(!h.length){$('ans').innerHTML='<div class="note"><b>Non c’è tra i tuoi libri</b>Prova un’altra parola del titolo, o guarda tra quelli da controllare.</div>';return draw()}
 const w=h.map(where),same=w.every(x=>x.m===w[0].m&&x.k===w[0].k);
 if(h.length>3&&same&&new Set(h.map(i=>B(i).a)).size===1){const n=w.map(x=>x.n+1),a=Math.min(...n),z=Math.max(...n),un=z-a+1===h.length;$('ans').innerHTML=`<button class="hit" data-h="*"><b>${esc(posto(w[0]))}${un?`, dal ${a}° al ${z}°`:''}</b><span>${h.length} libri di ${esc(B(h[0]).a)}${un?'':', non tutti vicini: li vedi evidenziati'}</span></button>`;$('ans').ids=h;return show(h)}
 $('ans').innerHTML=h.slice(0,6).map((i,j)=>`<button class="hit${j?' alt':''}" data-h="${esc(i)}"><b>${esc(posto(w[j]))}, ${w[j].n+1}° da sinistra</b><span>«${esc(B(i).t)}»${B(i).a?' di '+esc(B(i).a):''}, ${esc(near(i))}</span></button>`).join('')+(h.length>6?`<p class="small">E altri ${h.length-6}: aggiungi una parola.</p>`:'');show(h.length>1?h.filter(i=>where(i).m===w[0].m):h)}
$('ask').onsubmit=e=>{e.preventDefault();$('q').blur();ask($('q').value)};$('q').oninput=()=>{if(!$('q').value)ask('')};
$('ans').onclick=e=>{const b=e.target.closest('[data-h]');if(b)show(b.dataset.h==='*'?$('ans').ids:b.dataset.h)};
$('tutti').onclick=()=>{clear();draw()};
$('mob').onclick=e=>{if(e.target.dataset.k){cur=e.target.dataset.k;clear();draw()}};
$('mode').onclick=e=>{if(e.target.dataset.m){mode=e.target.dataset.m;clear();draw()}};$('crit').onclick=e=>{if(e.target.dataset.c){crit=e.target.dataset.c;draw()}};
$('ok').onclick=()=>{const m=mob(),p=suggest();st.old={id:m.id,rip:m.rip};m.rip=p;save();mode='now';draw();scrollTo(0,0);toast('Fatto: ora le risposte usano questa disposizione')};
$('undo').onclick=()=>{mob().rip=st.old.rip;st.old=null;save();clear();draw();toast('Riordino annullato')};

/* ---------- elenco ---------- */
function list(){const by=$('by').value,q=norm($('f').value).split(' ').filter(Boolean),g=$('g').value,grp={};
 const x=all().filter(i=>(!g||B(i).g===g)&&q.every(t=>norm(B(i).t+' '+B(i).a).includes(t)));
 (by==='r'?x:x.sort(cmp)).forEach(i=>(grp[by==='r'?posto(where(i)):by==='l'&&B(i).l==='?'?Q:B(i)[by]||'Autore da scrivere']??=[]).push(i));
 const k=Object.keys(grp);if(by==='g')k.sort((a,b)=>GEN.indexOf(a)-GEN.indexOf(b));
 $('n').textContent=x.length===1?'1 libro':x.length+' libri';$('list').innerHTML=k.map(n=>`<h2><span>${esc(n)}</span><span>${grp[n].length}</span></h2>`+grp[n].map(i=>{const w=where(i);return`<button class="it" data-b="${esc(i)}"><u style="background:${esc(B(i).bg)}"></u><span><b>${esc(B(i).t)}</b><span class="small">${esc(B(i).a||'Tocca per completare')}</span></span><em class="small">R${w.k+1}, ${w.n+1}°</em></button>`}).join('')).join('')||'<p>Nessun libro con questi filtri.</p>'}
$('f').oninput=$('g').onchange=$('by').onchange=list;
$('g').innerHTML='<option value="">Tutti i generi</option>'+GEN.map(x=>`<option>${x}</option>`).join('');$('dg').innerHTML=GEN.map(x=>`<option>${x}</option>`).join('');

/* ---------- scheda ---------- */
let ed=null,nuovo=null; // ed: id in modifica; nuovo: libro non ancora salvato
function propose(b){ // punto consigliato per un libro nuovo
 const tmp='§';st.libri[tmp]=b;let r=null;
 const pick=f=>{const gr={};all().forEach(i=>{if(f(B(i))){const w=where(i);(gr[w.m.id+'|'+w.k]??=[]).push([i,w])}});const x=Object.values(gr).sort((a,b)=>b.length-a.length)[0];if(!x)return;const nx=x.find(([i])=>cmp(tmp,i)<0);const w=(nx||x.at(-1))[1];return{m:w.m,k:w.k,n:w.n+(nx?0:1)}};
 if(b.a)r=pick(o=>norm(o.a)===norm(b.a));if(!r&&b.g!==Q)r=pick(o=>o.g===b.g);
 if(!r){const c=st.mobili.flatMap(m=>m.rip.map((x,k)=>({m,k,n:x.length,w:W(x)}))).sort((a,b)=>a.w-b.w)[0];r=c}
 delete st.libri[tmp];return r}
function slots(n){const[mi,k]=$('dr').value.split('|'),m=st.mobili.find(x=>x.id===mi),x=m.rip[+k].filter(i=>i!==ed);$('dx').innerHTML='<option value="0">Primo a sinistra</option>'+x.map((i,j)=>`<option value="${j+1}">${j+2}°, dopo «${esc(B(i).t)}»</option>`).join('');$('dx').value=Math.min(n??x.length,x.length)}
function scheda(b,w){$('dh').textContent=nuovo?'Nuovo libro':b.t;$('dt').value=b.t;$('da').value=b.a;$('dg').value=b.g;$('dl').value=b.l;$('dc').value=b.bg.length===4?'#'+[...b.bg.slice(1)].map(c=>c+c).join(''):b.bg;
 $('dr').innerHTML=st.mobili.flatMap(m=>m.rip.map((_,k)=>`<option value="${esc(m.id)}|${k}">${esc(m.nome)}, ${k+1}</option>`)).join('');$('dr').value=w.m.id+'|'+w.k;slots(w.n);
 $('dd').hidden=!!nuovo;$('dd').textContent='Togli dalla libreria';$('dd').dataset.si='';
 $('dp').textContent=nuovo?'Posizione consigliata già scelta: puoi cambiarla.':`Ora: ${posto(w)}, ${w.n+1}° da sinistra`;$('d').showModal();$('dh').scrollIntoView?.()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;nuovo=null;ed=b.dataset.b;scheda(B(ed),where(ed))});
$('dr').onchange=()=>slots();$('dq').onclick=()=>$('d').close();
let toccato=false;$('dx').onchange=()=>toccato=true;$('dr').addEventListener('change',()=>toccato=true);
const ripropone=()=>{if(!nuovo||toccato)return;const a=$('da').value.trim(),w=propose({...nuovo,t:$('dt').value.trim(),a,s:a===nuovo.a?nuovo.s:cog(a),g:$('dg').value});$('dr').value=w.m.id+'|'+w.k;slots(w.n)};
$('dg').onchange=$('da').onchange=$('dt').onchange=ripropone;
const chiaro=h=>{const n=parseInt(h.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))>150};
$('df').onsubmit=e=>{e.preventDefault();const o=nuovo||B(ed),a=$('da').value.trim(),c={t:$('dt').value.trim()||o.t,a,g:$('dg').value,l:$('dl').value,s:a===o.a?o.s:cog(a)},bg=$('dc').value,[mi,k]=$('dr').value.split('|'),R=()=>st.mobili.find(x=>x.id===mi).rip[+k];
 if(nuovo||bg!==$('dc').dataset.v){c.bg=bg;c.fg=chiaro(bg)?'#17181a':'#ffffff'}
 if(nuovo){ed='n'+Date.now().toString(36);st.libri[ed]={...o,...c};R().splice(+$('dx').value,0,ed);st.old=null;const w=where(ed);$('esito').innerHTML=`<div class="note"><b>Aggiunto: ${esc(c.t)}</b>${esc(posto(w))}, ${w.n+1}° da sinistra, ${esc(near(ed))}</div>`;$('isbn').value='';toast('Libro aggiunto')}
 else{Object.assign(o,c);const w=where(ed),j=+$('dx').value;if(w.m.id!==mi||w.k!==+k||w.n!==j){w.m.rip[w.k].splice(w.n,1);R().splice(j,0,ed);st.old=null}clear();toast('Salvato')}
 nuovo=null;save();$('d').close();refresh()};
new MutationObserver(()=>{if($('d').open){$('dc').dataset.v=$('dc').value;toccato=false}}).observe($('d'),{attributes:true,attributeFilter:['open']});
$('dd').onclick=()=>{const b=$('dd');if(!b.dataset.si){b.dataset.si='1';b.textContent='Tocca ancora per togliere';return}const w=where(ed);w.m.rip[w.k].splice(w.n,1);delete st.libri[ed];st.old=null;save();clear();$('d').close();refresh();toast('Libro tolto')};

/* ---------- ISBN ---------- */
const okEan=s=>/^97[89]\d{10}$/.test(s)&&[...s].reduce((n,c,i)=>n+c*(i%2?3:1),0)%10===0;
function isbn13(s){s=s.replace(/[^\dXx]/g,'');if(s.length===10){const b='978'+s.slice(0,9);s=b+(10-[...b].reduce((n,c,i)=>n+c*(i%2?3:1),0)%10)%10}return okEan(s)?s:null}
const lingua=s=>/^(97888|97912)/.test(s)?'Italiano':/^978[01]/.test(s)||/^9798/.test(s)?'Inglese':/^9784/.test(s)?'Giapponese':'Altra';
async function get(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error('risposta '+r.status);return await r.json()}finally{clearTimeout(t)}}
async function sbn(n){const j=await get('https://opac.sbn.it/opacmobilegw/search.json?isbn='+n),r=j.briefRecords?.[0];if(!r)return null;
 const t=r.titolo.split(' / ')[0].replace(/\[[^\]]*\]/g,'').replace(/\s*:\s*$/,'').replace(/\s+:\s+/g,': ').replace(/\s+/g,' ').trim();
 const f=j.facetRecords?.find(x=>x.facetName==='nomef')?.facetValues?.map(x=>x[0])||[],resp=norm(r.titolo.split(' / ')[1]||'').split(' traduzione')[0];
 let raw=r.autorePrincipale||f.filter(x=>!/traduttore/.test(x)).find(x=>resp.includes(norm(x.split(',')[0])))||'';raw=raw.replace(/<[^>]*>/g,'').trim();
 const[s,nm]=raw.split(',').map(x=>x.trim().replace(/(^|[\s'-])\p{Ll}/gu,c=>c.toUpperCase()));return{t,a:nm?nm+' '+s:s||'',s:s||''}}
async function ol(n){const k='ISBN:'+n,j=await get(`https://openlibrary.org/api/books?bibkeys=${k}&format=json&jscmd=data`),r=j[k];if(!r)return null;const a=(r.authors||[]).map(x=>x.name).join(', ');return{t:r.title,a,s:cog(a)}}
let giro=0;
async function cerca(n){const id=++giro,E=$('esito');$('isbn').value=n;const gia=all().find(i=>B(i).isbn===n);
 if(gia){const w=where(gia);E.innerHTML=`<div class="note"><b>Ce l’hai già: ${esc(B(gia).t)}</b>${esc(posto(w))}, ${w.n+1}° da sinistra</div>`;return}
 if(!navigator.onLine){E.innerHTML='<div class="note"><b>Sei senza internet</b>Puoi scriverlo a mano: l’ISBN resta salvato.</div>';return apri({isbn:n,l:lingua(n)})}
 E.innerHTML='<div class="note">Cerco nei due archivi…</div>';
 const[a,b]=await Promise.allSettled([sbn(n),ol(n)]);if(id!==giro)return;const S=a.value,O=b.value;
 if(!S&&!O){const ko=[a.status==='rejected'&&'SBN',b.status==='rejected'&&'Open Library'].filter(Boolean);E.innerHTML=`<div class="note"><b>${ko.length===2?'Archivi non raggiungibili':'Libro non trovato'}</b>${ko.length?'Non risponde: '+ko.join(' e ')+'. ':''}Completa a mano.</div>`;return apri({isbn:n,l:lingua(n)})}
 const debole=S&&/^(\d+|vol\b.*)/i.test(S.t);let r=S&&!(debole&&O)?{...S}:{...O,...(O&&!O.a&&S?{a:S.a,s:S.s}:{})};if(!r.a&&O?.a){r.a=O.a;r.s=O.s}
 if(/^\d+$/.test(r.t)){const fr=all().find(i=>norm(B(i).s)===norm(r.s)&&/ \d+$/.test(B(i).t));if(fr)r.t=B(fr).t.replace(/\d+$/,'')+r.t;else r.t='Volume '+r.t}
 const x={...r,isbn:n,l:lingua(n)},dop=all().find(i=>simile(B(i),x));
 if(dop){const w=where(dop);E.innerHTML=`<div class="note"><b>Forse ce l’hai già: ${esc(B(dop).t)}</b>${esc(posto(w))}, ${w.n+1}° da sinistra<div class="two" style="margin-top:8px"><button id="ds">È questo</button><button id="dn">È un altro</button></div></div>`;
  $('ds').onclick=()=>{B(dop).isbn=n;save();E.innerHTML='';toast('ISBN collegato al libro')};$('dn').onclick=()=>{E.innerHTML='';apri(x)};return}
 E.innerHTML='';apri(x)}
function simile(b,x){if(b.isbn||!b.s||norm(b.s)!==norm(x.s))return false;const k=o=>norm(o.t).split(' ').filter(w=>!STOP.has(w)),p=k(b),q=k(x),nu=v=>v.filter(w=>/^\d+$/.test(w)).join();
 if(nu(p)!==nu(q))return false;const[c,l]=p.length<q.length?[p,q]:[q,p];return c.length>0&&c.filter(w=>l.includes(w)).length/c.length>=.8}
function apri(x){const o={t:'',a:'',s:'',g:Q,l:'Italiano',bg:COL[Math.floor(Math.random()*COL.length)],fg:'#ffffff',w:60,h:88,...x};
 const fr=o.a&&all().find(i=>norm(B(i).a)===norm(o.a)&&B(i).g!==Q);if(fr){const f=B(fr);o.g=f.g;o.s=f.s;o.a=f.a;if(/ \d+$/.test(f.t)){o.w=f.w;o.h=f.h;o.bg=f.bg}}
 nuovo=o;ed=null;scheda(o,propose(o))}
$('fi').onsubmit=e=>{e.preventDefault();const n=isbn13($('isbn').value);$('isbn').blur();n?cerca(n):toast('ISBN non valido: controlla le cifre')};
$('mano').onclick=()=>apri({});

/* ---------- lettore di codici ---------- */
let zx;function lettore(){return zx??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lettore/zxing.js';s.onload=()=>{ZXingWASM.prepareZXingModule({overrides:{locateFile:(p,d)=>p.endsWith('.wasm')?new URL('lettore/zxing_reader.wasm',location.href).href:d+p}});ok()};s.onerror=()=>{zx=null;no(Error('lettore'))};document.head.append(s)})}
async function leggi(img){const r=await ZXingWASM.readBarcodes(img,{formats:['EAN-13'],tryHarder:true,maxNumberOfSymbols:3});return r.map(x=>x.text).find(okEan)}
let flusso=null;function stopCam(){flusso?.getTracks().forEach(t=>t.stop());flusso=null;$('cam').hidden=true;$('scan').textContent='Inquadra il codice'}
$('scan').onclick=async()=>{if(flusso)return stopCam();$('esito').innerHTML='';
 try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});flusso=s;$('cam').hidden=false;$('scan').textContent='Ferma';const v=$('vid');v.srcObject=s;await v.play();await lettore();
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  while(flusso===s){if(v.videoWidth){const w=Math.min(1280,v.videoWidth);c.width=w;c.height=w*v.videoHeight/v.videoWidth;x.drawImage(v,0,0,c.width,c.height);const n=await leggi(x.getImageData(0,0,c.width,c.height)).catch(()=>null);if(n&&flusso===s){stopCam();return cerca(n)}}await new Promise(r=>setTimeout(r,160))}
 }catch(e){stopCam();$('esito').innerHTML=`<div class="note"><b>${e.name==='NotAllowedError'?'Fotocamera non autorizzata':'Fotocamera non disponibile'}</b>Usa una foto del codice o scrivi l’ISBN.</div>`}};
$('foto').onclick=()=>$('ff').click();
$('ff').onchange=async()=>{const f=$('ff').files[0];$('ff').value='';if(!f)return;$('esito').innerHTML='<div class="note">Leggo il codice…</div>';try{await lettore();const n=await leggi(f);if(n)return cerca(n)}catch{}$('esito').innerHTML='<div class="note"><b>Codice non letto</b>Riprova più vicino e con più luce, o scrivi l’ISBN.</div>'};
document.addEventListener('visibilitychange',()=>document.hidden&&stopCam());

/* ---------- menu ---------- */
function menu(){$('ver').textContent=VERSIONE;$('mm').innerHTML=st.mobili.map(m=>{const n=m.rip.flat().length,v=!m.rip.at(-1).length;return`<div class="note" style="margin:0"><label>Nome<input id="nome-${esc(m.id)}" data-n="${esc(m.id)}" value="${esc(m.nome)}"></label><p class="small" style="margin:8px 0">${m.rip.length} ripiani, ${n} libri</p><div class="two"><button data-p="${esc(m.id)}">Più un ripiano</button>${v?m.rip.length>1?`<button data-t="${esc(m.id)}">Togli l’ultimo vuoto</button>`:!n&&st.mobili.length>1?`<button data-x="${esc(m.id)}">Togli mobile</button>`:'':''}</div></div>`}).join('')}
$('mm').onchange=e=>{const i=e.target.dataset.n,v=e.target.value.trim();if(!i)return;if(v){st.mobili.find(m=>m.id===i).nome=v;save();toast('Nome salvato')}menu()};
$('mm').onclick=e=>{const{p,t,x}=e.target.dataset,i=p||t||x;if(!i)return;const m=st.mobili.find(o=>o.id===i);if(p)m.rip.push([]);if(t)m.rip.pop();if(x){st.mobili=st.mobili.filter(o=>o!==m);if(cur===i)cur=st.mobili[0].id}if(st.old?.id===i)st.old=null;save();menu()};
$('nm').onsubmit=e=>{e.preventDefault();st.mobili.push({id:'m'+Date.now().toString(36),nome:$('nn').value.trim(),rip:Array.from({length:+$('nr').value},()=>[])});$('nn').value='';save();menu();toast('Mobile aggiunto')};
$('esp').onclick=async()=>{const d=new Date(),n=`libreria-copia-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,f=new File([JSON.stringify(st)],n,{type:'application/json'});
 if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')toast('Copia non salvata')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('imp').onclick=()=>$('fimp').click();
$('fimp').onchange=async()=>{const f=$('fimp').files[0];$('fimp').value='';if(!f)return;let o;try{o=JSON.parse(await f.text())}catch{}if(!valido(o)||!o.mobili.length)return toast('File non valido: nessuna modifica');
 $('chk').innerHTML=`<div class="note"><b>Copia con ${Object.keys(o.libri).length} libri</b>Sostituisce i ${all().length} di adesso.<div class="two" style="margin-top:8px"><button id="no">Annulla</button><button id="si" class="main">Sostituisci</button></div></div>`;
 $('no').onclick=()=>$('chk').innerHTML='';$('si').onclick=()=>{st={lotti:[],old:null,...o};cur=st.mobili[0].id;save();$('chk').innerHTML='';menu();toast('Copia ripristinata')}};
$('prova').onclick=async()=>{$('pres').innerHTML='<div class="note">Provo…</div>';const r=await Promise.allSettled([sbn('9788854529380'),ol('9784088847382')]);$('pres').innerHTML=['SBN (libri italiani)','Open Library'].map((n,i)=>`<div class="note"><b>${n}: ${r[i].status==='fulfilled'&&r[i].value?'funziona':'non funziona'}</b>${esc(r[i].status==='fulfilled'?r[i].value?'Letto «'+r[i].value.t+'»':'Risponde, ma senza il libro di prova':'Motivo: '+(r[i].reason?.message||'bloccato'))}</div>`).join('')};
$('agg').onclick=async()=>{if(!navigator.onLine)return toast('Serve internet per aggiornare');toast('Aggiorno…');try{for(const k of await caches.keys())if(k.startsWith('libreria-'))await caches.delete(k);const r=await navigator.serviceWorker?.getRegistration();await r?.unregister()}catch{}location.replace(location.pathname+'?v='+Date.now())};

/* ---------- navigazione e copertina ---------- */
function refresh(){({S:draw,E:list,A(){},M:menu})[view]()}
function go(v){if(v!=='A')stopCam();view=v;for(const k of'SEAM')$('v'+k).hidden=k!==v;document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));refresh();scrollTo(0,0)}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('[data-v]');if(b)go(b.dataset.v)};
{const C=['#c8232d','#1f6c6c','#e3a52e','#26306b','#e9e4da','#2f9160','#dc6a2c','#8fc1e3','#7a1f33','#e48bb3','#17181a','#2680c2'];let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
 const libro=(x,y,w,h,c)=>{const d=c==='#e9e4da'||c==='#8fc1e3'||c==='#e3a52e'?'#17181a':'#fff',k=Math.floor(rnd()*4);return`<g transform="translate(${x} ${y-h})"><rect width="${w}" height="${h}" rx="2" fill="${c}"/><rect width="${w*.16}" height="${h}" rx="2" fill="#fff" opacity=".2"/><rect x="${w*.84}" width="${w*.16}" height="${h}" fill="#000" opacity=".16"/>${k===0?`<path d="M0 ${h*.14}h${w}M0 ${h*.18}h${w}M0 ${h*.84}h${w}" stroke="${d}" stroke-width="1.6" opacity=".8"/>`:k===1?`<rect x="${w*.24}" y="${h*.16}" width="${w*.52}" height="${h*.44}" rx="1" fill="${d}" opacity=".85"/>`:k===2?`<circle cx="${w/2}" cy="${h*.8}" r="${w*.22}" fill="${d}" opacity=".85"/><rect x="${w*.4}" y="${h*.14}" width="${w*.2}" height="${h*.48}" fill="${d}" opacity=".6"/>`:`<rect x="${w*.38}" y="${h*.12}" width="${w*.24}" height="${h*.7}" rx="1" fill="${d}" opacity=".75"/>`}</g>`};
 const fila=(y,x0,x1,p)=>{let o='',x=x0,i=p;while(x<x1-20){const w=20+rnd()*22,h=128+rnd()*44;o+=libro(x,y,w,h,C[i++%C.length]);x+=w+1}return o};
 const piano=y=>`<rect x="-400" y="${y}" width="1190" height="13" fill="url(#p)"/><path d="M-400 ${y+.5}H790" stroke="#cfd0d4"/><rect x="-400" y="${y+13}" width="1190" height="16" fill="url(#o)"/>`;
 $('cop').innerHTML=`<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="p" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e6e7ea"/></linearGradient><linearGradient id="o" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".13"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect x="-400" width="1190" height="844" fill="#fff"/>
 ${fila(214,-395,790,0)}${piano(214)}
 <g font-family="Jost,Futura,sans-serif" fill="#17181a"><text x="34" y="352" font-size="56" font-weight="700">La mia</text><text x="34" y="410" font-size="56" font-weight="700">libreria</text></g>
 <g transform="translate(291 454) rotate(-14)">${libro(0,0,31,158,'#c8232d')}</g><g>${libro(323,454,34,150,'#26306b')}${libro(358,454,26,166,'#e3a52e')}${fila(454,385,790,5)}</g>${piano(454)}
 ${fila(694,-395,232,4)}<g transform="translate(246 694)">${[[0,-26,118,26,'#2f9160','#fff'],[8,-48,104,22,'#e9e4da','#17181a'],[3,-72,112,24,'#dc6a2c','#fff']].map(([x,y,w,h,c,d])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x}" y="${y+h-4}" width="${w}" height="4" fill="#000" opacity=".16"/><rect x="${x+w*.24}" y="${y+h*.4}" width="${w*.52}" height="${h*.2}" rx="1" fill="${d}" opacity=".8"/>`).join('')}</g>${fila(694,376,790,2)}${piano(694)}
 <text x="195" y="778" text-anchor="middle" font-family="Jost,Futura,sans-serif" font-size="19" fill="#63666b">Tocca per entrare</text></svg>`;
 $('cop').onclick=()=>{$('cop').classList.add('via');setTimeout(()=>$('cop').hidden=true,380)}}
go('S');
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
