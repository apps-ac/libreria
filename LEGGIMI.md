# La mia libreria

Versione 1.0.0

App personale: catalogo dei libri, "dov'è?", riordino consigliato, aggiunta con ISBN. Funziona offline.

## File

- `index.html`: pagine e stile
- `app.js`: logica, `VERSIONE`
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

- SBN: `opac.sbn.it/opacmobilegw/search.json?isbn=`
- Open Library: `openlibrary.org/api/books`
- Google Books non usato: senza chiave rifiuta le richieste

## Versioni

- 1.0.0: prima versione, 75 dorsi dalla prima foto (69 letti, 6 da controllare)
