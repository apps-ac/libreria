# La mia libreria

Versione 2.6.5

App personale: catalogo dei libri, "dov'è?", riordino consigliato, aggiunta con ISBN. Funziona offline.

## File

- `index.html`: pagine e stile
- `app.js`: logica, `VERSIONE`
- `altro.js`: generi, copertine, ritaglio dei dorsi, conferma della foto, consigli
- `autore.js`: pagina di un autore, doppioni e serie
- `google.html`, `google.js`: riquadro isolato per la ricerca su Google Libri
- `diag.js`: registro per i blocchi su iPhone, da togliere quando la causa è trovata
- `libri.js`: libri letti dalle foto, un lotto per foto
- `sw.js`: uso offline, `CACHE` con la versione
- `lettore/`: lettore di codici a barre (zxing-wasm, MIT)
- `jost.woff2`: carattere (OFL)

## Regole

- A ogni modifica alzare la versione in `app.js`, `sw.js` e `LEGGIMI.md`
- Consegna: zip dei soli file cambiati, `libreria-X.Y.Z.zip`
- Non cambiare la chiave `la-mia-libreria-v1`: contiene i libri salvati
- Non cambiare gli `id` dei libri né dei lotti già pubblicati
- Foto nuova: aggiungere un lotto a `LOTTI`. Stesso `mobile` per lo stesso mobile, `da` è il primo ripiano (0 = in alto)
- Novità: prima demo, poi attendere il "vai"

## Archivi ISBN

- Google Libri: `www.google.com/books/feeds/volumes`, senza chiave, letto come script in un iframe isolato (`google.html`, servizio vecchio: può chiudere)
- SBN non usato: dal sito dell'app le richieste sono bloccate (verificato il 2027-01-01)
- Open Library: `openlibrary.org/api/books`

## Foto dei ripiani

- L'app manda la foto a Gemini (veloce: 3.6-flash, 3.5-flash-lite, 3.8-flash; precisa: 3.8-flash per primo)
- Chiave solo nel telefono, voce `la-mia-libreria-gemini`: mai nei file né nella copia di sicurezza
- Bozza da controllare: `la-mia-libreria-bozza`

## Generi, copertine e dorsi

- `g` genere principale, `gg` altri generi, `gk` generi già controllati. `VEC`: generi uniti delle versioni vecchie, validi finché non vengono divisi
- `cop`: `g:id` Google Libri, `o:numero` Open Library, `f` foto propria. Le copertine si caricano da internet
- `ed` editore, `ie` ISBN preso dall'edizione scelta
- Dorsi e copertine fotografate: IndexedDB `la-mia-libreria-img`, chiavi `d:id` e `c:id`; entrano nella copia di sicurezza (`img`)
- Goodreads non usato: niente chiavi nuove dal 2020, estrazione vietata dai termini
- Consigli: `st.con` ultimi, `st.des` mi interessano, `st.no` scartati

## Pagina autore

- Elenco da `openlibrary.org/search.json` con `lang=it`, fino a 600 voci. Ogni lingua ha la sua riga: la stessa ricerca con `lang` diverso dà titolo e copertina di quell'edizione (serve `key` in `fields`). All'apertura le lingue dei miei libri, le altre quando si scelgono. Google Libri aggiunge copertine e titoli italiani
- Fuori le antologie con più di 8 autori. Gli omonimi possono restare
- Doppioni: stesso titolo nella stessa lingua, senza articolo iniziale; libri tradotti cercati su Open Library (`operaDi`); il resto a mano con «È lo stesso libro»
- `st.ug`: unioni a mano, `opera|lingua` -> `b:id` o `w:opera|lingua`. Entra nella copia di sicurezza
- `la-mia-libreria-autori`: elenchi scaricati (ultimi 6 autori, validi 30 giorni) e opere dei libri miei. Si può perdere
- «Mi interessa» usa `st.des`, lo stesso elenco di Consigli; `w` = opera, `lg` = lingua, `y` = anno

## Mobili

- `m.rip` è una lista piatta: colonna 1 dall'alto in basso, poi colonna 2 e così via
- `m.col` ripiani per colonna, `m.lar` larghezze, `m.vuoti` caselle segnate vuote, `m.stanza`
- `sistema()` completa i dati delle versioni vecchie

## Protezione dei dati

- `ripara()` controlla i dati all'avvio e nelle copie; `guasto` blocca `save()` finché non si sceglie come recuperare
- Copia d'emergenza: IndexedDB `la-mia-libreria-emergenza`, chiave `ultima`, scritta all'avvio e quando l'app va in secondo piano (senza immagini)
- `la-mia-libreria-copia`: data dell'ultima copia di sicurezza e rinvio del promemoria

## Siti permessi

- `index.html` ha una Content-Security-Policy: gira solo codice del repo (niente script nella pagina né `onclick`) e si contattano solo i siti elencati
- Un sito nuovo va aggiunto lì: `img-src` per le copertine, `connect-src` per i servizi
- Motivo: la memoria è in comune con le altre app di `apps-ac.github.io`, compreso il token CardTrader di TCG

## Versioni

- 2.6.5: «Vedi su Feltrinelli» solo nella scheda dei libri che non hai trovati da un autore (`x` o `c.w`)
- 2.6.4: scheda dei libri che non hai (`schedaX`), da pagina autore e Consigli, con trama, editore, pagine e ISBN da Google Libri; la pagina autore non si ridisegna mentre la si tocca
- 2.6.3: «Vedi su Feltrinelli» nella scheda e in «Mi interessano»: apre la ricerca sul sito (`urlFel`). L'app Feltrinelli non accetta i link dei libri
- 2.6.2: pagina autore, una riga per lingua con titolo e copertina di quell'edizione; copertine mancanti cercate su Google Libri titolo per titolo; articoli iniziali ignorati nei confronti
- 2.6.1: pagina autore, di base solo opere nelle lingue dei miei libri; le altre con un tocco
- 2.6.0: autore toccabile nel dettaglio e in Consigli, con pagina dei suoi libri che hai e che non hai: filtri, ordine, serie a volumi, «Mi interessa», «Ce l'ho già», «È lo stesso libro». Ordine in «Mi interessano»
- 2.5.2: copertina del libro in piedi mostrata solo se caricata, con nuovi tentativi (`metCop`); barra in alto blu finché c'è il comodino (`tinta`)
- 2.5.1: comodino con un solo libro in piedi, a caso tra quelli in lettura
- 2.5.0: copertina nuova: comodino con i libri in lettura (copertina) e alcuni non letti distesi (dorso fotografato, altrimenti colore e titolo), diversi a ogni apertura; un tocco ovunque entra. Quella di prima resta in `copScaffali()`: per tornare indietro `COPERTINA='scaffali'` in `app.js`
- 2.4.7: Consigli: copertine trovate anche con "Vol." o "New Edition" nel titolo, numero del volume sempre uguale, ricerca continuata se manca la copertina; titoli non trovati in fondo
- 2.4.6: bloccato il codice estraneo e limitati i siti contattabili; ricerca Google Libri in una pagina isolata a parte
- 2.4.5: Elenco veloce con tanti libri: righe disegnate a blocchi scorrendo (`RIGHE`, `altreRighe`), ordinamento più rapido
- 2.4.4: dati rovinati o spariti non più sovrascritti, con recupero; "Annulla" della foto chiede conferma se ci sono modifiche successive; promemoria della copia di sicurezza; ISBN a 10 cifre controllato; copie ripristinate verificate
- 2.4.3: solo misura, nessuna correzione. Registro di tocchi, tastiera, finestre e fermi del programma (`diag.js`), Menu → "Invia diagnosi"
- 2.4.2: Elenco prima di Scaffale nella barra e prima pagina dopo la copertina
- 2.4.1: righe di Gemini lette campo per campo anche se ne manca uno (`rigaLibro`); libri salvati male riconosciuti e sistemati rifacendo la foto (`rovinato`); correzione a pagina intera con testo conservato (`la-mia-libreria-testo`); schermo rimisurato dopo la tastiera; tolto il bordo rosso della scheda
- 2.4.0: gruppo "Letterature" (21 paesi) tra i generi, secondo il paese dell'autore; assegnate una volta agli autori noti (`AUT`, `st.lt`), le altre con "Proponi i generi" (`gl` = letteratura già controllata). Non per manga, fumetti e saggi
- 2.3.1: correzione e aggiunta nell'elenco della foto dentro la pagina, non più in una finestra (su iPhone i tasti non rispondevano); correzioni applicate anche ai libri già in libreria; niente tastiera automatica; errori visibili
- 2.3.0: consegna unica. 35 generi, più di uno per libro, filtro e proposte; scheda senza dove e posizione; aggiunta e ordine nella conferma della foto; scelta delle copertine; dorsi ritagliati dalla foto; Consigli
- 1.9.0: stato "In lettura" (`st`: `I`) nella scheda, in elenco e nei filtri
- 1.8.3: "Sistema i titoli" in maiuscolo con Gemini e conferma (`tk` = titolo già controllato); libri nuovi già nello stile giusto
- 1.8.2: swipe con Sposta ed Elimina in entrambi gli elenchi, scelta del ripiano sul disegno, trattini bassi tolti dai titoli salvati (una volta, `st.tb`)
- 1.8.1: barra in basso fuori dallo scorrimento (su iPhone restava a metà schermo), scorre solo `main`; niente trattini bassi nei titoli letti dalle foto
- 1.8.0: Elenco di un ripiano con trascinamento, swipe per eliminare, aggiunta nel ripiano scelto da foto, codice o a mano
- 1.7.0: "Trova" a tutto schermo, solo il libro cercato a colori (consegnata insieme alla 1.8.0)
- 1.6.1: Google Libri al posto di SBN, che blocca le richieste dall'app; genere proposto, serie riconosciute
- 1.6.0: non letto come stato iniziale, voto da 0 a 5 con mezze stelle (campo `v`, assente = senza voto), filtro e ordine per voto
- 1.5.0: Casa con "Disegno", "Riempi" e "Svuota" separati, ridisegno da foto, aggiungi o sostituisci, casella successiva, svuotamento annullabile (`la-mia-libreria-annulla`)
- 1.4.0: lettura foto a pezzi, libri contati in diretta, modelli veloci con poco ragionamento, cambio modello se Google non risponde, letture interrotte conservate
- 1.3.2: avviso a fine lettura da ogni pagina, pallino su Aggiungi, "Forse doppione", illeggibili ripetuti non spuntati
- 1.3.1: indirizzo della chiave Gemini da copiare, al posto del link che si bloccava
- 1.3.0: scheda con i dettagli, letto e da leggere (campo `st`: `L` o `D`), filtro in Elenco
- 1.2.0: stanze, mobili a colonne disegnati, forma da foto, risposta con stanza, ripiano e lato, riordino per mobile, stanza o casa
- 1.1.0: foto dei ripiani dall'app, controllo prima di salvare, libri già presenti riconosciuti
- 1.0.0: prima versione, 75 dorsi dalla prima foto (69 letti, 6 da controllare)
