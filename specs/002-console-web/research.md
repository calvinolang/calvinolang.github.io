# Ricerca e Decisioni Architetturali — Tappa 2: Console Web di Calvino

**Directory Specifica**: `specs/002-console-web`
**Data**: 2026-12-05
**Specifica di riferimento**: [spec.md](spec.md)

Questo documento consolida le decisioni tecniche della Fase 0 per progettare `@calvino/web` nel
rispetto integrale della [Costituzione](../../.specify/memory/constitution.md) e della struttura
monorepo introdotta nella Tappa 1.

---

## 1. Collocazione nel Monorepo e Isolamento dal Sito Legacy

- **Decisione**: Creare un nuovo pacchetto workspace `@calvino/web` nella cartella `packages/web/`,
  affiancato a `packages/nucleo` e `packages/cli`, con pagina autonoma `packages/web/index.html` e
  output di build statico in `packages/web/dist/`.
- **Razionale**:
  - Sfrutta il campo `"workspaces": ["packages/*"]` già presente in `package.json` alla radice e il
    pattern `packages/*/test/**/*.test.ts` già configurato in `vitest.config.ts`.
  - Garantisce la piena integrità (Principio VII, `FR-015`) di tutti i file del sito legacy alla
    radice (`index.html`, `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`,
    `font-awesome/`, `mail/`, `calvino.pdf`, `calvino.zip`).
  - Consuma `@calvino/nucleo` direttamente come dipendenza workspace senza modificarne alcun file
    (Principio III, `FR-007`).
  - Espone una funzione pubblica `montaConsoleWeb(contenitore, opzioni)` così che nella Tappa 7 il
    nuovo sito possa incorporare direttamente la console web senza duplicare codice.
- **Alternative valutate**:
  - *Sottocartella pubblica alla radice (es. `console/`)*: rischia di mescolare codice sorgente e
    artefatti compilati nella radice pubblicata da GitHub Pages prima della Tappa 7.
  - *Repository separato*: vietato dai vincoli costituzionali ("Repository unico").

---

## 2. Stack Frontend e Strumenti di Build: TypeScript Puro + Vite

- **Decisione**: Sviluppare `@calvino/web` in **TypeScript 5.x (`strict: true`, ESM)** e **CSS
  standard** (con variabili CSS semantiche) senza alcun framework UI a runtime, utilizzando **Vite**
  esclusivamente come strumento di sviluppo e bundling statico (`devDependencies`).
- **Razionale**:
  - Aderisce al Principio IV (semplicità, chiarezza, nessuna complessità accidentale): una console
    conversazionale a trascrizione lineare con prompt `<textarea>` è naturalmente modellabile con
    DOM standard, codice compatto, leggibile e privo di dipendenze runtime esterne oltre a
    `@calvino/nucleo`.
  - L'uso sistematico di `textContent` (vietando `innerHTML` per qualsiasi testo utente, nome file,
    output o diagnostica) garantisce per costruzione `FR-006` (nessuna interpretazione di markup o
    rischio XSS).
  - Vite è già allineato a Vitest (che si appoggia internamente a Vite), risolve senza attrito gli
    import workspace di `@calvino/nucleo` sia in sviluppo sia nel bundle di produzione statico
    (`base: "./"`), e genera un bundle leggero e 100% locale nel browser (`FR-016`).
  - L'assenza di un framework UI rende `montaConsoleWeb(elemento, opzioni)` incorporabile in
    qualsiasi architettura scelta per il sito nella Tappa 7.
- **Alternative valutate**:
  - *React / Preact / Svelte*: aggiungono dipendenze runtime, complessità di build e vincoli
    sull'integrazione della Tappa 7 senza portare benefici concreti a una console monocolonna.
  - *xterm.js*: pensato per emulazione PTY a byte-stream; compromette selezione testo nativa,
    a-capo responsivo su schermi stretti, accessibilità semantica e drag-and-drop nativo.
  - *Solo `tsc` senza bundler*: rende fragile la risoluzione dei moduli workspace nel browser e non
    produce un pacchetto statico auto-contenuto pronto per l'uso offline/locale.

---

## 3. Separazione Architetturale: Controllore Puro vs Vista DOM e Adattatore File

- **Decisione**: Separare `@calvino/web` in tre strati con responsabilità nette:
  1. **Controllore puro indipendente dal DOM** (`controllore.ts`, `comandi.ts`,
     `programmaSalvabile.ts`, `cronologia.ts`, `nomiFile.ts`): gestisce `SessioneCalvino` (da
     `@calvino/nucleo`), stato della sessione (`attiva`/`terminata`), buffer multiriga tramite
     `eInputIncompleto`, cronologia navigabile (200 voci), accumulo del programma salvabile,
     gestione dei 7 comandi `/` (`/aiuto`, `/carica`, `/esegui`, `/salva`, `/pulisci`, `/azzera`,
     `/esci`) e produzione di voci strutturate `VoceTrascrizione`.
  2. **Adattatore I/O file iniettabile** (`AdattatoreFile` in `tipi.ts` + implementazione browser
     `fileBrowser.ts`): astrae selezione file dal disco e scaricamento file `.calvino`.
  3. **Vista DOM e tema visivo** (`vistaDom.ts`, `tema.css`, `montaConsole.ts`, `main.ts`): rende
     le voci strutturate in DOM con `textContent`, gestisce tastiera (`Invio`, `Shift+Invio`,
     `↑`/`↓`, `Ctrl+C`/`Esc`, `Ctrl+L`), incolla multiriga, drag-and-drop di file `.calvino`,
     scorrimento automatico, barra discreta inferiore con scorciatoie cliccabili e pulsante di
     riavvio dopo `/esci`.
- **Razionale**:
  - Consente di testare in modo deterministico e istantaneo tutta la logica applicativa, i comandi
    `/`, la parità al 100% con `@calvino/nucleo` e la compatibilità con `@calvino/cli` in Node
    puro tramite `AdattatoreFile` fittizio.
  - Ricalca il modello di iniezione I/O già collaudato con successo in `@calvino/cli`
    (`DipendenzeComandi`, `OpzioniConsole`).
- **Alternative valutate**:
  - *Accoppiare direttamente DOM, eventi file e chiamate a `@calvino/nucleo`*: renderebbe fragile il
    testing dei flussi di caricamento/salvataggio e mescolerebbe regole di dominio con dettagli UI.

---

## 4. Caricamento e Salvataggio File `.calvino` nel Browser

- **Decisione**:
  - **Caricamento (`/carica`, `/esegui <nome>` su file non attivo, drag-and-drop)**:
    - Utilizzare un `<input type="file" accept=".calvino,text/plain">` attivato sincronicamente nel
      turno del gesto utente (pressione di `Invio` sul prompt o click sulla scorciatoia), così che
      tutti i browser (Chromium, Firefox, Safari) aprano la finestra di sistema senza blocchi.
    - Gestire l'annullamento della finestra di dialogo tramite l'evento standard `cancel` su
      `<input type="file">` affiancato da un fallback sicuro su `window.focus` (con breve attesa
      controllata) per i browser che non emettono `cancel` in ogni circostanza.
    - Validare dimensione (`<= 1 MB`), assenza di byte nulli (`0x00`) e decodifica UTF-8 stretta
      (`new TextDecoder("utf-8", { fatal: true })`) prima di passare il sorgente a `verifica(...)`
      di `@calvino/nucleo`.
  - **Salvataggio (`/salva [nome.calvino]`)**:
    - Generare un `Blob` UTF-8 (`text/plain;charset=utf-8`) con il sorgente del programma salvabile
      e avviare il download tramite URL temporaneo (`URL.createObjectURL`) e link `download`
      revocato immediatamente dopo l'avvio.
    - Normalizzare e validare il nome file in `nomiFile.ts`: rifiutare separatori di percorso
      (`/`, `\`), `..` e caratteri di controllo/vietati; aggiungere automaticamente `.calvino` se
      privo di estensione; usare il nome del file attivo o `programma.calvino` se omesso.
- **Razionale**:
  - `Blob` + `<a download>` funziona in modo uniforme al 100% su Chromium, Firefox, Safari e
    dispositivi mobili, rispettando direttamente il nome file scelto con `/salva nome.calvino`
    senza finestre di permessi proprietarie.
  - La validazione UTF-8 stretta e il limite di 1 MB proteggono i principianti da blocchi del
    browser se scelgono per errore un'immagine o un archivio binario.
- **Alternative valutate**:
  - *File System Access API (`showOpenFilePicker` / `showSaveFilePicker`)*: non supportata in
    Firefox né in Safari; aggiunge complessità non portabile e richiede gestione di permessi
    specifici di Chromium. Potrà essere valutata solo come miglioramento progressivo opzionale in
    futuro se mai richiesto.

---

## 5. Parità Visiva e Interazione da Tastiera con `@calvino/cli`

- **Decisione**:
  - Riprodurre fedelmente la grammatica visiva di `packages/cli/src/tema.ts`:
    - Intestazione riquadrata in ciano (`╭──...──╮`, `Calvino <VERSIONE_CALVINO>  ·  Console
      interattiva`, sottotitolo con comandi chiave) con adattamento pulito su schermi stretti.
    - Prompt principale `calvino ❯ ` (ciano grassetto) e prompt di continuazione `··· ` (attenuato).
    - Risultato di espressione `↳ <valore>` (`↳` verde, valore ciano); nessun `↳ nullo` su
      dichiarazioni o `stampa(...)`.
    - Pannello errori con la medesima struttura della CLI: `✖ <categoria> in <origine> (riga R,
      colonna C)` in rosso grassetto, numero di riga con separatore `│` attenuato, caret `^^^`
      allineati in rosso grassetto, `Cosa è successo:` in grassetto e `Suggerimento:` in giallo.
    - Barra inferiore discreta (stile `agy` / `claude-cli`) che mostra l'eventuale file attivo e le
      scorciatoie cliccabili in italiano (`Carica`, `Salva`, `Aiuto`).
  - Gestione tastiera del prompt `<textarea>`:
    - `Invio` (senza `Shift`): invia il testo corrente (anche se incollato su più righe) al
      controllore; se `eInputIncompleto(buffer)` è vero, passa al prompt `··· `.
    - `Shift+Invio`: inserisce un ritorno a capo manuale nel campo di input.
    - `↑` / `↓`: naviga la cronologia quando il cursore è rispettivamente sulla prima o sull'ultima
      riga del campo, lasciando inalterato il movimento del cursore all'interno di un blocco
      multiriga.
    - `Ctrl+C` (solo se non c'è testo selezionato nella pagina, preservando la copia standard) ed
      `Esc`: annullano la riga o il blocco multiriga in corso.
    - `Ctrl+L`: pulisce la trascrizione esattamente come `/pulisci`.
- **Razionale**: Garantisce coerenza immediata tra CLI e console web (`FR-001`, `FR-004`, `FR-005`,
  `FR-008`, `FR-014`) rispettando al contempo le convenzioni naturali del browser (copia testo,
  incolla multiriga, accesso anche da mouse/touch).
- **Alternative valutate**:
  - *`<input type="text">` monoriga*: impedisce `Shift+Invio` e spezza l'incolla di codice
    multiriga dagli appunti.
  - *`contenteditable`*: comportamento inconsistente tra browser per cursore, incolla formattato e
    accessibilità.

---

## 6. Strategia di Verifica Automatica

- **Decisione**: Usare **Vitest** (già presente alla radice del monorepo) aggiungendo **`happy-dom`**
  come sola `devDependency` per i test del layer DOM (`// @vitest-environment happy-dom`),
  articolando la suite di `packages/web/test/` in 5 gruppi:
  1. `controllore.test.ts`: valutazione interattiva, multiriga, cronologia, tutti i 7 comandi `/`,
     suggerimenti per comandi sconosciuti, casi limite (`/carica` annullato, `/salva` vuoto, nomi
     non validi, file binario/>1 MB, `/esegui` con errore e rollback, `/esci` e riavvio).
  2. `paritaNucleo.test.ts`: esecuzione automatica della suite di programmi `.calvino` validi e casi
     di errore `.errore.json` di `packages/nucleo/test/esempi/` dentro il controllore web,
     verificando corrispondenza 1:1 di stampe e diagnostiche con `@calvino/nucleo`.
  3. `compatibilitaCli.test.ts`: verifica end-to-end del ciclo `scrivi in console web → /salva →
     /azzera → /carica → /esegui` ed esecuzione dello stesso file `.calvino` salvato tramite
     `@calvino/cli` con confronto esatto dell'output.
  4. `vistaDom.test.ts` (`happy-dom`): verifica del montaggio in DOM, intestazione, prompt
     `calvino ❯ ` / `··· `, pannelli di errore in italiano, tastiera (`Enter`, `Shift+Enter`,
     `↑`/`↓`, `Ctrl+C`, `Escape`, `Ctrl+L`), incolla multiriga, drag-and-drop file, scorciatoie
     barra inferiore, sicurezza del testo letterale (`<script>`/`<b>` stampati come testo puro),
     `/esci` + riavvio nuova sessione e assenza di stringhe inglesi nell'interfaccia.
  5. `integrita.test.ts`: verifica automatica che il sito legacy e `calvino.zip` siano intatti e che
     `@calvino/web` importi `@calvino/nucleo` direttamente senza copie o fork del motore.
- **Razionale**: Copre il 100% di `FR-001`–`FR-018` e `SC-001`–`SC-006`, si esegue in pochi secondi
  con `npm test` senza scaricare binari di browser pesanti e mantiene piena integrazione con la
  suite esistente della Tappa 1.
- **Alternative valutate**:
  - *Playwright*: utile per verifiche visuali su browser reali, ma pesante per il ciclo CI/locale di
    base; la verifica su browser reale viene comunque documentata nella guida operativa
    [quickstart.md](quickstart.md).
