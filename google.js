// Gira solo dentro il riquadro isolato aperto da gscript() in app.js: qui arriva codice di Google, che non vede i dati dell'app
'use strict';
if(self.origin==='null'&&parent!==self){const p=new URLSearchParams(location.hash.slice(1)),m=x=>parent.postMessage({id:p.get('id'),...x},'*');
 self.cb=j=>m({v:JSON.parse(JSON.stringify(j))});
 const s=document.createElement('script');s.src='https://www.google.com/books/feeds/volumes?alt=json-in-script&callback=cb&max-results='+(+p.get('max')||5)+(+p.get('da')>1?'&start-index='+ +p.get('da'):'')+'&q='+encodeURIComponent(p.get('q')||'');s.onerror=()=>m({err:1});document.body.append(s)}
