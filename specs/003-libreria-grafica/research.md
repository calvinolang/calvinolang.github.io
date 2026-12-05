# Ricerca e Decisioni Architetturali — Tappa 3: Libreria Grafica in Italiano (`p5.js`)

**Directory Specifica**: `specs/003-libreria-grafica`
**Data**: 2026-12-05
**Specifica di riferimento**: [spec.md](spec.md)

Questo documento consolida le decisioni architetturali della Fase 0 per integrare la libreria
`Grafica` basata su `p5.js` nell'ecosistema Calvino nel rispetto integrale della
[Costituzione](../../.specify/memory/constitution.md) e dei vincoli delle Tappe 1 e 2.

---

## 1. Separazione tra Nucleo Puro (`@calvino/nucleo`) e Motore `p5.js` (`@calvino/web`)

- **Decisione**:
  - Inserire in `@calvino/nucleo` (`packages/nucleo/src/grafica/`) tutta la semantica della libreria
    `Grafica`: firme statiche per il controllore dei tipi, catalogo colori italiani, validazione
    degli argomenti e delle invarianti (tela creata, stack `salvaStile`/`ripristinaStile`,
    `iniziaForma`/`terminaForma`, intervalli numerici), catalogo diagnostiche didattiche in italiano,
    interfaccia astratta `DriverGrafico` e `creaDriverGraficoRegistratore()` (headless, zero
    dipendenze).
  - Isolare `p5.js` esclusivamente in `@calvino/web` (`packages/web/src/grafica/driverP5.ts` e
    `pannelloTela.ts`), che implementa `DriverGrafico` delegando la resa effettiva a `p5.js` in
    modalità istanza.
- **Razionale**:
  - Preserva il Principio III ("Unico Nucleo dell'Interprete"): tutte le regole di tipo, le
    validazioni e i messaggi di errore sono definiti in un unico posto e risultano identici in
    console web, CLI e test.
  - Mantiene `@calvino/nucleo` a **zero dipendenze runtime** (`dependencies: {}`, `types: []`),
    pronto sia per il browser sia per Node.js sia per il futuro plugin VS Code (Tappa 6).
  - Rende testabile il 100% dei programmi grafici `.calvino` e dei casi di errore in Vitest puro
    senza bisogno di canvas reali o browser headless pesanti (Principio V).
- **Alternative valutate**:
  - *Importare `p5` dentro `@calvino/nucleo`*: violerebbe l'isolamento del nucleo (introducendo
    dipendenze DOM/browser nel nucleo usato anche da CLI e futuro plugin VS Code).
  - *Definire `Grafica` solo dentro `@calvino/web`*: violerebbe esplicitamente il Principio III
    ("Nessuna funzionalità del linguaggio, regola semantica o messaggio di errore PUÒ esistere in
    una sola delle tre interfacce").

---

## 2. Esecuzione dei Callback di Animazione ed Eventi nel Nucleo (`Q2: A`)

- **Decisione**:
  - Esporre internamente in `packages/nucleo/src/esecutore/interprete.ts` una funzione
    `eseguiCallbackUtente(fn, argomenti, opzioni)` che invoca una chiusura `ValoreFunzioneUtente`
    catturata da `Grafica.anima(fn)` o dai gestori `Grafica.suClickMouse`/`Grafica.suTastoPremuto`
    usando un contatore **nuovo e isolato** di passi (`maxPassiEsecuzione`) e profondità di
    ricorsione (`maxProfonditaRicorsione`) per ogni singolo fotogramma o evento.
  - Estendere `SessioneCalvino` con i metodi `eseguiFotogramma()` e
    `notificaEventoGrafico(evento)` (oltre al callback opzionale `suErroreGrafico` nelle opzioni)
    che invocano il callback registrato, emettono eventuali `stampa(...)` e, in caso di errore o
    ciclo infinito, arrestano immediatamente il ciclo (`fermaCiclo()`) notificando una sola
    `Diagnostica` strutturata in italiano.
- **Razionale**:
  - Garantisce scoping lessicale e chiusure autentiche: una variabile `variabile x = 0` dichiarata
    prima di `Grafica.anima(() => { x = x + 1; ... })` viene letta e aggiornata naturalmente ad ogni
    fotogramma sia nei file `.calvino` sia al prompt interattivo.
  - Un errore o un ciclo infinito in un fotogramma interrompe il ciclo alla prima occorrenza senza
    bloccare il browser né inondare la console (`SC-004`, `FR-013`).
- **Alternative valutate**:
  - *Rieseguire l'intero AST del programma ad ogni fotogramma*: perderebbe lo stato mutabile delle
    variabili locali e non funzionerebbe nella console interattiva.
  - *Compilare i callback in funzioni JavaScript*: vietato dai vincoli architetturali della Tappa 1
    (nessuna traduzione in JS né `eval`).

---

## 3. Versione e Modalità di Uso di `p5.js` in `@calvino/web`

- **Decisione**:
  - Adottare **`p5` serie 1.x stabile** (`p5@^1.11.3`) come dipendenza runtime del solo pacchetto
    `@calvino/web`, sempre istanziata in **instance mode** (`new p5((p) => { ... }, contenitore)`).
  - Non esporre alcuna funzione o variabile globale di `p5` su `window`.
  - Avvolgere ogni interazione con `p5` dietro un'interfaccia interna minima in `driverP5.ts` così
    che i test `happy-dom` possano verificare l'intero pannello tela e il ciclo di vita senza
    dipendere da implementazioni Canvas 2D mancanti in DOM simulati.
- **Razionale**:
  - `p5` 1.x è la versione stabile di riferimento per grafica 2D Processing con API consolidata e
    comportamento prevedibile (a differenza della 2.0 ancora in transizione).
  - La modalità istanza permette di distruggere pulitamente ogni tela (`p.remove()`) su `/azzera`,
    `/esegui`, `/esci` o `distruggi()` e consentirà più console indipendenti nelle pagine tutorial
    della Tappa 7.
- **Alternative valutate**:
  - *`p5` in modalità globale*: inquina `window`, impedisce istanze multiple e rende fragile il
    ciclo di vita tra `/azzera` e `/esegui`.
  - *Canvas 2D nativo scritto a mano senza `p5.js`*: violerebbe esplicitamente la Costituzione e
    `docs/visione.md`, che richiedono una libreria grafica basata su `p5.js`.

---

## 4. Layout del Pannello Tela e Isolamento Tastiera nella Console Web

- **Decisione**:
  - Mantenere il pannello tela **nascosto** all'avvio e durante ogni sessione non grafica
    (preservando al 100% l'estetica della Tappa 2 — `FR-011`, `SC-005`).
  - Alla prima chiamata `Grafica.creaTela(w, h)`, mostrare automaticamente il pannello tela accanto
    alla console su schermi larghi (`>= 960px`, layout a due colonne flessibile) o sopra la console
    su schermi stretti (`< 960px`).
  - Dotare il pannello tela di una barra compatta coerente con il tema scuro della CLI contenente:
    - titolo e dimensioni (`Tela 400 × 300`);
    - pulsante `Pausa` / `Riprendi` (attivo quando è registrata un'animazione con `Grafica.anima`);
    - pulsante `Salva immagine` (scarica la tela corrente come `disegno.png`);
    - pulsante `Chiudi tela` (ferma l'eventuale ciclo e richiude il pannello).
  - **Isolamento tastiera**: il contenitore della tela è focalizzabile (`tabindex="0"`). Gli eventi
    `keydown`/`keyup` destinati a `Grafica.suTastoPremuto`/`suTastoRilasciato` si attivano solo
    quando il focus è sul pannello tela (dopo un click sulla tela) e non quando l'utente sta
    digitando nel `<textarea>` del prompt della console.
- **Razionale**: Evita conflitti tra digitazione dei comandi al prompt e controlli da tastiera di
  giochi/animazioni (frecce, barra spaziatrice, lettere), offrendo al contempo un'esperienza
  fluida e intuitiva.
- **Alternative valutate**:
  - *Pannello tela sempre visibile*: sprecherebbe metà schermo per tutti gli esercizi puramente
    testuali/matematici, rompendo la parità visiva con la CLI della Tappa 2.

---

## 5. Comportamento di `@calvino/cli` con Programmi Grafici

- **Decisione**:
  - Collegare in `packages/cli/src/cli.ts` e `packages/cli/src/console.ts` il driver headless
    `creaDriverGraficoRegistratore()` di `@calvino/nucleo`.
  - Tutti i controlli statici, le validazioni degli argomenti grafici, i calcoli e `stampa(...)`
    vengono eseguiti normalmente; se il programma ha invocato `Grafica.creaTela(...)`, la CLI
    emette un avviso chiaro e non bloccante in italiano (`Nota: questo programma usa la libreria
    Grafica. Apri la console web di Calvino per visualizzare la tela.`) e termina con codice `0`
    (oppure con codice `1` e la medesima diagnostica italiana della console web se sono presenti
    errori).
- **Razionale**: Garantisce coerenza assoluta tra CLI e console web (Principio III) senza introdurre
  dipendenze grafiche desktop/Electron pesanti in `@calvino/cli`.

---

## 6. Gestione Colori Italiani, Gradi Predefiniti e Diagnostiche Dedicate

- **Decisione**:
  - Definire in `packages/nucleo/src/grafica/colori.ts` un dizionario chiuso di **19 colori
    italiani** (case-insensitive, con suggerimento del più vicino tramite `suggerisciSimile` in caso
    di refuso come `"rossso"` → `'rosso'`), più formato esadecimale (`#RGB` / `#RRGGBB`), scala di
    grigi (`1` o `2` numeri in `0..255`) e RGB/RGBA (`3` o `4` numeri in `0..255`).
  - Impostare `"gradi"` come unità angolare predefinita per `Grafica.ruota` e `Grafica.arco`
    (configurabile via `Grafica.modalitaAngoli("gradi" | "radianti")`).
  - Introdurre codici diagnostici dedicati (`GRA001`–`GRA010`) nel catalogo di `@calvino/nucleo`
    così da garantire sempre `(riga, colonna, rigaCodice, messaggio, suggerimento)` in italiano
    semplice e verificabile nei test automatici.
- **Razionale**: Rende immediatamente leggibili e prevedibili gli errori per principianti,
  allineando la libreria grafica agli standard qualitativi della Tappa 1 (Principi I, IV e V).
