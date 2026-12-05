# Guida Rapida di Validazione — Tappa 2: Console Web di Calvino

**Directory Specifica**: `specs/002-console-web`
**Data**: 2026-12-05
**Riferimenti**: [spec.md](spec.md) · [data-model.md](data-model.md) · [contracts/console-web.md](contracts/console-web.md)

Questa guida descrive i passaggi riproducibili per verificare end-to-end la Tappa 2 una volta
completata l'implementazione.

---

## Prerequisiti

- Node.js `>= 22.0.0` e `npm` installati.
- Dipendenze del monorepo installate dalla radice del repository:

```bash
npm install
```

---

## 1. Verifica Build, Controllo Tipi e Suite di Test Automatici

Dalla radice del repository:

```bash
# Compila @calvino/nucleo, @calvino/cli e @calvino/web (bundle statico in packages/web/dist/)
npm run build

# Controllo dei tipi TypeScript su tutti e tre i pacchetti
npm run typecheck

# Esegue tutti i test automatici (nucleo + CLI + console web)
npm test
```

**Esito atteso**:
- Tutti i build e controlli di tipo terminano con codice `0`.
- Tutti i test di `packages/nucleo/test/`, `packages/cli/test/` e `packages/web/test/` superano la
  verifica:
  - `controllore.test.ts`: comandi `/`, multiriga, cronologia, salvataggio/caricamento, casi limite;
  - `paritaNucleo.test.ts`: 100% di parità su tutti i programmi `.calvino` validi e casi di errore
    della Tappa 1;
  - `compatibilitaCli.test.ts`: file salvato con `/salva` dalla console web eseguito con identico
    risultato sia in console web sia con `@calvino/cli`;
  - `vistaDom.test.ts`: rendering DOM, tastiera, drag-and-drop, sicurezza testo letterale, `/esci`
    + riavvio, assenza di testo inglese;
  - `integrita.test.ts`: sito legacy e `calvino.zip` intatti, nessuna copia o fork di
    `@calvino/nucleo`.

---

## 2. Validazione Interattiva nel Browser (Console Web Autonoma)

Avvia il server di sviluppo locale dedicato alla console web:

```bash
npm run dev:web
```

Apri l'URL locale mostrato nel terminale in un browser moderno (Chromium, Firefox o Safari) e
verifica i seguenti scenari:

### Scenario A — Aspetto CLI, espressioni, multiriga e cronologia
1. Controlla l'intestazione riquadrata `Calvino 2.0  ·  Console interattiva` e il prompt
   `calvino ❯ ` interamente in italiano.
2. Inserisci `2 + 2` → verifica `↳ 4`.
3. Inserisci `costante saluto = "Ciao"` → nessun `↳ nullo` stampato.
4. Inserisci `stampa(saluto)` → stampa `Ciao` senza `↳ nullo`.
5. Inserisci su più righe:
   ```calvino
   funzione quadrato(n: numero): numero {
     ritorna n * n
   }
   ```
   Verifica che dopo la prima riga il prompt diventi `··· ` e che alla chiusura di `}` la funzione
   venga definita. Chiama `quadrato(7)` → verifica `↳ 49`.
6. Premi `↑` / `↓` per verificare la cronologia. Inizia un blocco `se (vero) {` e premi `Ctrl+C`
   (o `Esc`) → verifica `Input multiriga annullato.` e che `quadrato(7)` continui a funzionare.

### Scenario B — Pannelli di errore in italiano e protezione da cicli infiniti
1. Inserisci `saluto = "Altro"` → verifica il pannello errori identico alla CLI (`✖`, riga numerata,
   `^^^`, `Cosa è successo:`, `Suggerimento:`) e che `saluto` valga ancora `"Ciao"`.
2. Inserisci `mentre (vero) { }` → verifica che l'esecuzione si arresti con diagnostica in italiano
   senza bloccare la scheda del browser.

### Scenario C — Ciclo completo Salva → Azzera → Carica → Esegui (e verifica CLI)
1. Digita `/salva prova.calvino` → verifica il download del file `prova.calvino` e la conferma in
   italiano con numero di righe.
2. Digita `/azzera` → verifica la conferma e che `quadrato(7)` segnali ora identificatore non
   definito.
3. Digita `/carica` (oppure trascina `prova.calvino` sulla console) e seleziona `prova.calvino` →
   verifica `File caricato: prova.calvino (... righe). Digita /esegui per eseguirlo.`.
4. Digita `/esegui` → verifica che `Ciao` venga stampato e che `quadrato(7)` restituisca di nuovo
   `↳ 49`.
5. (Opzionale da terminale) Esegui `node packages/cli/dist/bin.js <percorso>/prova.calvino` →
   verifica lo stesso output prodotto nella console web.

### Scenario D — Comandi `/aiuto`, `/pulisci`, `/esci` e comando sconosciuto
1. Digita `/aiutoo` → verifica il suggerimento `Forse intendevi '/aiuto'?`.
2. Digita `/aiuto` → verifica l'elenco completo dei 7 comandi `/` in italiano.
3. Digita `/pulisci` (o `Ctrl+L`) → verifica schermo ripulito e variabili ancora attive.
4. Digita `/esci` → verifica `A presto!`, prompt disattivato e pulsante `Nuova sessione` funzionante.

---

## 3. Verifica Vincoli Costituzionali (Nucleo e Sito Legacy)

Dalla radice del repository:

```bash
# Verifica che nessun file di @calvino/nucleo sia stato modificato
git status -- packages/nucleo

# Verifica che nessun file del sito legacy o calvino.zip sia stato modificato o rimosso
git status -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip
```

**Esito atteso**: entrambi i comandi non riportano alcuna modifica.
