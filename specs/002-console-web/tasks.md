---

description: "Elenco attività per l'implementazione della Tappa 2: Console Web di Calvino"
---

# Elenco Attività: Console Web di Calvino (Tappa 2)

**Input**: Documenti di design da `specs/002-console-web/`
**Prerequisiti**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/console-web.md](contracts/console-web.md), [quickstart.md](quickstart.md)
**Test**: Inclusi in modo obbligatorio per il Principio V della [Costituzione](../../.specify/memory/constitution.md) e `FR-018` (Vitest + `happy-dom`, suite di parità sugli esempi `.calvino` ed errori `.errore.json` della Tappa 1 e compatibilità round-trip con `@calvino/cli`).

**Organizzazione**: Le attività sono raggruppate per Storia Utente (`US1`–`US5`) in ordine di priorità così da consentire implementazione e verifica indipendenti di ciascun incremento.

## Formato: `[ID] [P?] [US#?] Descrizione con percorso file`

- **[P]**: Eseguibile in parallelo (file diversi, nessuna dipendenza da attività incomplete)
- **[US#]**: Storia Utente di appartenenza (`US1`, `US2`, `US3`, `US4`, `US5`)
- I percorsi dei file fanno riferimento alla struttura monorepo definita in [plan.md](plan.md)

## Convenzioni di Percorso

- Nuovo pacchetto workspace `@calvino/web` in `packages/web/` (affiancato a `packages/nucleo/` e `packages/cli/`)
- **VINCOLI NON NEGOZIABILI**:
  - Nessun file di `packages/nucleo/` DEVE essere modificato (`FR-007`, `FR-015`, Principio III)
  - Nessun file del sito legacy (`index.html`, `Webviewer-1.html`, `calvino.zip`, `calvino.pdf`, `Calvino.groovy`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`) DEVE essere modificato o rimosso (`FR-015`, Principio VII)

---

## Fase 1: Configurazione Iniziale (Infrastruttura `@calvino/web`)

**Scopo**: Inizializzazione del pacchetto workspace `@calvino/web` con TypeScript strict ESM, Vite e `happy-dom` senza alterare `packages/nucleo` né il sito legacy.

- [X] T001 Creare il manifest del pacchetto `@calvino/web` con dipendenza runtime unica `"@calvino/nucleo": "*"` e script `dev`/`build`/`preview`/`typecheck` in `packages/web/package.json` e la configurazione TypeScript (`lib: ["ES2022", "DOM", "DOM.Iterable"]`, project reference `../nucleo`) in `packages/web/tsconfig.json`
- [X] T002 [P] Creare la configurazione Vite (`base: "./"`, alias `@calvino/nucleo`, build statico in `packages/web/dist`) in `packages/web/vite.config.ts`
- [X] T003 [P] Creare la pagina HTML autonoma in italiano (`lang="it"`, titolo e contenitore principale della console web) in `packages/web/index.html`
- [X] T004 Aggiungere le devDependencies `vite` e `happy-dom` e aggiornare gli script del monorepo (`build`, `typecheck`, `dev:web`) in `package.json`, quindi eseguire `npm install` nella radice del repository (dipende da T001, T002, T003)

**Checkpoint**: Workspace `@calvino/web` configurato e riconosciuto da npm workspaces, Vite e Vitest; `packages/nucleo` e sito legacy intatti.

---

## Fase 2: Fondamenta (Prerequisiti Bloccanti per Tutte le Storie)

**Scopo**: Tipi condivisi, gestione cronologia, validazione nomi/file e modello del programma salvabile che tutte le Storie Utente condividono.

**⚠️ CRITICO**: Nessuna Storia Utente può iniziare prima del completamento di questa fase.

- [X] T005 [P] Definire i tipi condivisi (`StatoVitaSessione`, `FileAttivo`, `ProgrammaSalvabile`, `StatoConsoleWeb`, `VoceTrascrizione`, `EsitoSelezioneFile`, `AdattatoreFile`, `OpzioniControllore`, `ControlloreConsoleWeb`, `OpzioniMontaggio`, `IstanzaConsoleWeb`) in `packages/web/src/tipi.ts` secondo [contracts/console-web.md](contracts/console-web.md) e [data-model.md](data-model.md) (`StatoVitaSessione`, `FileAttivo.nome`, `FileAttivo.sorgente`, `FileAttivo.numeroRighe`, `ProgrammaSalvabile.baseFile`, `ProgrammaSalvabile.frammentiSessione`, `StatoConsoleWeb.statoVita`, `StatoConsoleWeb.inContinuazione`, `StatoConsoleWeb.fileAttivo`, `StatoConsoleWeb.haProgrammaSalvabile`, `StatoConsoleWeb.trascrizione`, `VoceTrascrizione.tipo`)
- [X] T006 [P] Implementare `CronologiaComandi` navigabile con frecce `↑`/`↓` e ripristino bozza in `packages/web/src/cronologia.ts` rispettando i vincoli di [data-model.md](data-model.md) (`CronologiaComandi.voci`, `CronologiaComandi.indice`, `CronologiaComandi.bozzaCorrente`)
- [X] T007 [P] Implementare la validazione/normalizzazione dei nomi file per `/salva`, il conteggio righe e la validazione di dimensione e decodifica UTF-8 senza byte nulli in `packages/web/src/nomiFile.ts` rispettando [data-model.md](data-model.md) (`FileAttivo.nome`, `FileAttivo.sorgente`, `FileAttivo.numeroRighe`)
- [X] T008 [P] Implementare la gestione deterministica del programma salvabile (`componiSorgenteSalvabile`, accodamento frammenti validi, sostituzione da file eseguito, azzeramento) in `packages/web/src/programmaSalvabile.ts` rispettando [data-model.md](data-model.md) (`ProgrammaSalvabile.baseFile`, `ProgrammaSalvabile.frammentiSessione`)

**Checkpoint**: Fondamenta complete — tutte le strutture dati e utility pure di `@calvino/web` sono pronte e tipizzate.

---

## Fase 3: Storia Utente 1 - Programmare nella console web con lo stesso aspetto e modello conversazionale della CLI (Priorità: P1) 🎯 MVP

**Obiettivo**: Permettere a un principiante di aprire la console web nel browser, vedere lo stesso aspetto e intestazione della CLI, valutare espressioni, dichiarazioni e blocchi multiriga con stato persistente tramite `@calvino/nucleo`, usare `Shift+Invio`, `Ctrl+C`/`Esc`, incolla multiriga e cronologia `↑`/`↓`.

**Verifica Indipendente**: Eseguire `packages/web/test/controllore.test.ts` e `packages/web/test/vistaDom.test.ts` (sezioni US1) e aprire `npm run dev:web` verificando intestazione italiana, prompt `calvino ❯ ` / `··· `, espressioni `↳`, assenza di `↳ nullo`, multiriga, cronologia e resa letterale sicura del testo.

### Implementazione per Storia Utente 1

- [X] T009 [US1] Implementare il controllore headless (`creaControlloreConsole`: avvio sessione con `creaSessione` e `VERSIONE_CALVINO` di `@calvino/nucleo`, valutazione espressioni/istruzioni con `formattaValore(..., "console")` e senza `↳ nullo`, rilevamento multiriga tramite `eInputIncompleto`, incolla multiriga unitario, annullamento input e navigazione cronologia) in `packages/web/src/controllore.ts` rispettando [data-model.md](data-model.md) (`StatoConsoleWeb.inContinuazione`, `StatoConsoleWeb.haProgrammaSalvabile`, `StatoConsoleWeb.trascrizione`) e [contracts/console-web.md](contracts/console-web.md) (dipende da T005, T006, T008)
- [X] T010 [P] [US1] Creare il foglio di stile del tema scuro coerente con `@calvino/cli` (variabili CSS semantiche, riquadro intestazione `╭──...──╮`, prompt `calvino ❯ ` e `··· `, valore `↳`, messaggi di sistema/successo, layout responsivo su schermi stretti) in `packages/web/src/stili/tema.css` secondo [contracts/console-web.md](contracts/console-web.md)
- [X] T011 [US1] Implementare la vista DOM sicura (`textContent` esclusivo per ogni `VoceTrascrizione.tipo` definito in [data-model.md](data-model.md), `<textarea>` auto-ridimensionante, gestione `Invio`/`Shift+Invio`/`↑`/`↓`/`Ctrl+C` senza selezione/`Esc`, incolla multiriga, scorrimento automatico e focus del prompt) in `packages/web/src/vistaDom.ts` (dipende da T009, T010)
- [X] T012 [US1] Implementare la funzione esportabile `montaConsoleWeb(contenitore, opzioni)` in `packages/web/src/montaConsole.ts`, la facciata pubblica del pacchetto in `packages/web/src/index.ts` e il bootstrap della pagina autonoma in `packages/web/src/main.ts` secondo [contracts/console-web.md](contracts/console-web.md) (dipende da T011)

### Test per Storia Utente 1

- [X] T013 [P] [US1] Scrivere i test del controllore per intestazione, valutazione interattiva persistente, assenza di `↳ nullo` su dichiarazioni e `stampa(...)`, blocchi multiriga con `eInputIncompleto`, incolla multiriga, annullamento input e cronologia `↑`/`↓` (incluso limite 200 voci e ripristino bozza) in `packages/web/test/controllore.test.ts` (dipende da T009)
- [X] T014 [P] [US1] Scrivere i test DOM (`// @vitest-environment happy-dom`) per montaggio della console, intestazione riquadrata in italiano, prompt `calvino ❯ ` / `··· `, scorciatoie `Invio`/`Shift+Invio`/`↑`/`↓`/`Ctrl+C`/`Esc`, resa sicura come puro testo letterale di `<script>`/`<b>` (`FR-006`) e assenza di stringhe inglesi nell'interfaccia in `packages/web/test/vistaDom.test.ts` (dipende da T012)

**Checkpoint MVP**: Storia Utente 1 completa e verificabile in modo indipendente — la console web conversazionale funziona nel browser con lo stesso aspetto della CLI.

---

## Fase 4: Storia Utente 2 - Ricevere pannelli di errore didattici in italiano identici alla CLI (Priorità: P1)

**Obiettivo**: Visualizzare ogni errore prodotto da `@calvino/nucleo` in un pannello diagnostico in italiano identico a `@calvino/cli` (`✖`, numero riga, `^^^`, `Cosa è successo:`, `Suggerimento:`), preservare lo stato precedente della sessione dopo qualsiasi errore e verificare parità 1:1 con gli esempi della Tappa 1.

**Verifica Indipendente**: Eseguire `packages/web/test/paritaNucleo.test.ts` e le sezioni diagnostiche di `packages/web/test/vistaDom.test.ts`, verificando che il 100% degli esempi validi e dei casi di errore di `packages/nucleo/test/esempi/` coincida integralmente con la CLI.

### Implementazione per Storia Utente 2

- [X] T015 [US2] Implementare la resa completa del pannello errori per `VoceTrascrizione.tipo === "diagnostica"` (`✖ <categoria> in <origine> (riga R, colonna C)`, numero riga `│`, indicatori `^^^` allineati a colonna e lunghezza, `Cosa è successo:` e `Suggerimento:` in giallo, tutto reso tramite `textContent`) in `packages/web/src/vistaDom.ts` e gli stili diagnostici dedicati in `packages/web/src/stili/tema.css` secondo [contracts/console-web.md](contracts/console-web.md) (dipende da T011)
- [X] T016 [US2] Rifinire nel controllore `packages/web/src/controllore.ts` la gestione transazionale degli errori (emettendo eventuali stampe parziali e tutte le diagnostiche del nucleo senza alterare stato di sessione, `StatoConsoleWeb.fileAttivo` né `ProgrammaSalvabile.frammentiSessione` secondo [data-model.md](data-model.md), inclusi cicli e ricorsioni infinite bloccati dalle guardie del nucleo) (dipende da T009)

### Test per Storia Utente 2

- [X] T017 [P] [US2] Scrivere la suite automatica di parità 1:1 che esegue tutti i programmi `.calvino` validi (`.atteso.txt`) e tutti i casi di errore (`.errore.json`) di `packages/nucleo/test/esempi/` attraverso `@calvino/web` verificando corrispondenza integrale di stampe, valori, categoria, riga, colonna, spiegazione e suggerimento (oltre all'arresto controllato di cicli/ricorsioni infinite) in `packages/web/test/paritaNucleo.test.ts` (dipende da T016)
- [X] T018 [P] [US2] Estendere `packages/web/test/vistaDom.test.ts` con test DOM sui pannelli di errore in italiano (struttura `✖`, estratto numerato con `^^^`, `Cosa è successo:`, `Suggerimento:`, escape letterale del codice sorgente nell'estratto e integrità delle variabili definite prima dell'errore) (dipende da T015)

**Checkpoint**: Storie Utente 1 e 2 complete — la console web offre diagnostica italiana identica alla CLI con parità automatica verificata su `@calvino/nucleo`.

---

## Fase 5: Storia Utente 3 - Usare tutti i comandi `/` della CLI nella console web (Priorità: P1)

**Obiettivo**: Supportare i comandi `/aiuto`, `/pulisci` (`Ctrl+L`), `/azzera`, `/esci` (con stato terminato e pulsante `Nuova sessione`), il suggerimento per comandi `/` sconosciuti tramite `suggerisciSimile` di `@calvino/nucleo` e predisporre il routing per `/carica`, `/esegui` e `/salva`.

**Verifica Indipendente**: Invocare ciascun comando `/` e comandi sconosciuti in `packages/web/test/controllore.test.ts` e `packages/web/test/vistaDom.test.ts`, verificando messaggi in italiano, stato della trascrizione, stato della sessione e riavvio pulito dopo `/esci`.

### Implementazione per Storia Utente 3

- [X] T019 [US3] Implementare il dispatcher dei comandi `/` (`COMANDI_WEB_NOTI`, `/aiuto`, `/pulisci`, `/azzera`, `/esci`, suggerimento comandi sconosciuti via `suggerisciSimile` di `@calvino/nucleo`, oltre alla struttura di dispatch per `/carica`, `/esegui` e `/salva`) in `packages/web/src/comandi.ts` secondo [contracts/console-web.md](contracts/console-web.md) (dipende da T005, T007, T008)
- [X] T020 [US3] Integrare `gestisciComandoSlash`, `pulisciTrascrizione` e `riavviaSessione` in `packages/web/src/controllore.ts` gestendo le transizioni di `StatoVitaSessione` e `StatoConsoleWeb.statoVita` (`"attiva"` ↔ `"terminata"`) definite in [data-model.md](data-model.md) (dipende da T009, T019)
- [X] T021 [US3] Aggiungere la scorciatoia `Ctrl+L` (`/pulisci`), la disattivazione del prompt su sessione terminata e il pulsante `Nuova sessione` in italiano in `packages/web/src/vistaDom.ts` e i relativi stili in `packages/web/src/stili/tema.css` secondo [contracts/console-web.md](contracts/console-web.md) (dipende da T020)

### Test per Storia Utente 3

- [X] T022 [P] [US3] Estendere `packages/web/test/controllore.test.ts` con test per `/aiuto`, `/pulisci` (preservando variabili/funzioni/programma salvabile), `/azzera`, `/esci`, `riavviaSessione` e comandi sconosciuti (`/aiutoo`, `/esci2`, comando senza corrispondenza vicina) (dipende da T020)
- [X] T023 [P] [US3] Estendere `packages/web/test/vistaDom.test.ts` con test DOM per `/aiuto`, `/pulisci`, `Ctrl+L`, `/azzera`, `/esci` (prompt disattivato, messaggio `A presto!` e riavvio con click su `Nuova sessione`) e comandi sconosciuti (dipende da T021)

**Checkpoint**: Storie Utente 1, 2 e 3 complete — tutti i comandi conversazionali della CLI funzionano con piena parità nella console web.

---

## Fase 6: Storia Utente 4 - Salvare un programma `.calvino` sul disco locale e caricarlo da disco (Priorità: P1)

**Obiettivo**: Completare `/carica [nome]`, `/esegui [nome]` e `/salva [nome.calvino]` con adattatore file browser reale (incluso drag-and-drop e barra discreta inferiore con scorciatoie cliccabili), gestione di tutti i casi limite e compatibilità garantita con `calvino <file.calvino>` della CLI.

**Verifica Indipendente**: Eseguire i test di `packages/web/test/controllore.test.ts`, `packages/web/test/compatibilitaCli.test.ts` e `packages/web/test/vistaDom.test.ts` (sezioni US4) verificando il ciclo completo `scrivi → /salva → /azzera → /carica → /esegui` ed esecuzione del file salvato con `@calvino/cli`.

### Implementazione per Storia Utente 4

- [X] T024 [US4] Implementare l'adattatore file del browser (`creaAdattatoreFileBrowser`: `<input type="file" accept=".calvino,text/plain">` con rilevamento annullamento via evento `cancel` e fallback `focus`, controllo dimensione e decodifica UTF-8 secondo `FileAttivo.sorgente` in [data-model.md](data-model.md), e scaricamento UTF-8 tramite `Blob` + `<a download>`) in `packages/web/src/fileBrowser.ts` (dipende da T005, T007)
- [X] T025 [US4] Completare i comandi `/carica [nome]`, `/esegui [nome]` e `/salva [nome.calvino]` in `packages/web/src/comandi.ts` e i metodi `caricaFileDaOggetto`, `avviaCaricamentoInterattivo`, `avviaSalvataggioInterattivo` in `packages/web/src/controllore.ts` applicando la verifica isolata `verifica(sorgente, nome)` di `@calvino/nucleo` e tutte le regole di [data-model.md](data-model.md) (`FileAttivo.nome`, `StatoConsoleWeb.fileAttivo`, `ProgrammaSalvabile.baseFile`, `ProgrammaSalvabile.frammentiSessione`) e [contracts/console-web.md](contracts/console-web.md) (dipende da T019, T020)
- [X] T026 [US4] Integrare il trascinamento di file `.calvino` sull'area della console (con feedback visivo in italiano e validazione UTF-8/`<= 1 MB`), la barra discreta inferiore con `File attivo: <nome>` e scorciatoie cliccabili in italiano (`Carica (/carica)`, `Salva (/salva)`, `Aiuto (/aiuto)`) in `packages/web/src/vistaDom.ts`, `packages/web/src/stili/tema.css` e il collegamento predefinito a `creaAdattatoreFileBrowser` in `packages/web/src/montaConsole.ts` (dipende da T024, T025)

### Test per Storia Utente 4

- [X] T027 [P] [US4] Estendere `packages/web/test/controllore.test.ts` con test completi per `/carica` (valido, errori di sintassi/tipo senza alterare sessione o file attivo precedente, file vuoto/solo commenti, estensione diversa, argomento testuale, annullato, file binario/>1 MB), `/esegui` (file attivo, nessun file attivo, argomento uguale/diverso dal file attivo, errore a runtime con rollback stato precedente) e `/salva` (con nome, senza nome con/senza file attivo, aggiunta automatica `.calvino`, nome file non valido, sessione vuota, esclusione di comandi `/` ed errori, programma post-`/esegui` + istruzioni aggiuntive) (dipende da T025)
- [X] T028 [P] [US4] Scrivere i test di compatibilità round-trip (`scrivi in console web → /salva → /azzera → /carica → /esegui` ed esecuzione dello stesso file `.calvino` tramite `eseguiCli` di `@calvino/cli` con confronto esatto dell'output) in `packages/web/test/compatibilitaCli.test.ts` (dipende da T025)
- [X] T029 [P] [US4] Estendere `packages/web/test/vistaDom.test.ts` con test DOM per trascinamento file `.calvino` (valido, con errori e binario/>1 MB), barra discreta inferiore (`File attivo`, click su `Carica`, `Salva`, `Aiuto`) e test unitari dell'adattatore `packages/web/src/fileBrowser.ts` (download Blob UTF-8 e validazione dimensione/binario) (dipende da T026)

**Checkpoint**: Storie Utente 1–4 complete — salvataggio e caricamento `.calvino` su disco locale funzionano end-to-end con piena compatibilità CLI.

---

## Fase 7: Storia Utente 5 - Riutilizzo invariato del nucleo e piena integrità del sito legacy (Priorità: P2)

**Obiettivo**: Garantire e verificare automaticamente che `@calvino/nucleo` non subisca alcuna modifica, che non esistano fork del motore in `@calvino/web` e che tutti i file del sito legacy e `calvino.zip` restino completamente intatti fino alla Tappa 7.

**Verifica Indipendente**: Eseguire `packages/web/test/integrita.test.ts` e il controllo `git status` su `packages/nucleo` e sui file legacy.

### Test e Verifica per Storia Utente 5

- [X] T030 [P] [US5] Scrivere i test automatici di integrità in `packages/web/test/integrita.test.ts` verificando la presenza integra di tutti i file e le cartelle del sito legacy (`index.html`, `Webviewer-1.html`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`, `calvino.pdf`, `calvino.zip`), l'assenza di duplicazioni dell'interprete in `packages/web/src/` e l'importazione diretta da `@calvino/nucleo`
- [X] T031 [US5] Verificare con `git status -- packages/nucleo index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip` l'assenza totale di modifiche o rimozioni in `@calvino/nucleo` e nel sito legacy

**Checkpoint**: Tutte le 5 Storie Utente (`US1`–`US5`) complete e verificate.

---

## Fase 8: Rifinitura e Controlli Trasversali

**Scopo**: Verifica finale di qualità, italianità integrale, rispetto del diritto d'autore e validazione end-to-end di [quickstart.md](quickstart.md).

- [X] T032 [P] Eseguire l'audit di italianità integrale (Principio I: assenza di inglese tecnico nei testi esposti all'utente, etichette di accessibilità e messaggi I/O) e l'audit di conformità al diritto d'autore (Principio VI: zero brani/citazioni/immagini di Italo Calvino) su tutti i file di `packages/web/`
- [X] T033 Eseguire la validazione completa prevista da [quickstart.md](quickstart.md) (`npm run build`, `npm run typecheck`, `npm test`), verificare la generazione pulita del bundle statico autonomo in `packages/web/dist/` e confermare tutti i criteri di successo (`SC-001`–`SC-006`)

---

## Dipendenze e Ordine di Esecuzione

### Dipendenze tra Fasi

- **Fase 1 (Configurazione Iniziale)**: Nessuna dipendenza — avviabile subito (`T001`–`T004`).
- **Fase 2 (Fondamenta)**: Dipende dalla Fase 1 — **BLOCCA** tutte le Storie Utente (`T005`–`T008`, tutte eseguibili in parallelo tra loro).
- **Fase 3 (US1 — MVP)**: Dipende dalla Fase 2 (`T009`–`T014`).
- **Fase 4 (US2 — Diagnostica e Parità Nucleo)**: Dipende da `T009`/`T011` di US1 (`T015`–`T018`).
- **Fase 5 (US3 — Comandi `/`)**: Dipende da `T009`/`T011` di US1 (`T019`–`T023`); può procedere in parallelo a US2 sul layer `comandi.ts`.
- **Fase 6 (US4 — Salvataggio e Caricamento `.calvino`)**: Dipende da `T019`–`T021` di US3 (`T024`–`T029`; `T024` `fileBrowser.ts` può partire già dopo Fase 2).
- **Fase 7 (US5 — Integrità Nucleo e Sito Legacy)**: `T030` può essere scritto in parallelo a qualsiasi fase dopo Fase 1; `T031` va eseguito al termine delle implementazioni.
- **Fase 8 (Rifinitura)**: Dipende dal completamento di tutte le Storie Utente (`T032`–`T033`).

### Grafo Sintetico delle Storie Utente

```text
Fase 1 (Setup) ──▶ Fase 2 (Fondamenta)
                         │
                         ├──▶ Fase 3 (US1: Console conversazionale MVP)
                         │         ├──▶ Fase 4 (US2: Pannelli errori & Parità nucleo)
                         │         └──▶ Fase 5 (US3: Comandi /) ──▶ Fase 6 (US4: Salva/Carica .calvino)
                         │
                         └──▶ Fase 7 (US5: Integrità nucleo & sito legacy) ──▶ Fase 8 (Rifinitura)
```

---

## Esempi di Esecuzione in Parallelo

### Fase 2 (Fondamenta — 4 file indipendenti in parallelo)
```text
T005 [P] Definire i tipi condivisi in packages/web/src/tipi.ts
T006 [P] Implementare CronologiaComandi in packages/web/src/cronologia.ts
T007 [P] Implementare validazione/normalizzazione nomi file e UTF-8 in packages/web/src/nomiFile.ts
T008 [P] Implementare ProgrammaSalvabile in packages/web/src/programmaSalvabile.ts
```

### Fase 3 (US1 — Stile in parallelo al controllore, poi test in parallelo)
```text
# Blocco parallelo 1:
T009 [US1] Controllore headless in packages/web/src/controllore.ts
T010 [P] [US1] Tema CSS coerente con CLI in packages/web/src/stili/tema.css

# Blocco parallelo 2 (dopo T012):
T013 [P] [US1] Test controllore US1 in packages/web/test/controllore.test.ts
T014 [P] [US1] Test DOM US1 in packages/web/test/vistaDom.test.ts
```

### Fase 6 (US4 — Test in parallelo dopo completamento di T025–T026)
```text
T027 [P] [US4] Test controllore /carica, /esegui, /salva in packages/web/test/controllore.test.ts
T028 [P] [US4] Test round-trip web ↔ CLI in packages/web/test/compatibilitaCli.test.ts
T029 [P] [US4] Test DOM drag-and-drop, barra inferiore e fileBrowser in packages/web/test/vistaDom.test.ts
```

---

## Strategia di Implementazione

### Strategia MVP First (Storia Utente 1)
1. Completare **Fase 1 (Setup)** e **Fase 2 (Fondamenta)**.
2. Completare **Fase 3 (US1)** e verificare in autonomia il funzionamento della console web conversazionale con `npm test` e `npm run dev:web`.
3. Estendere incrementalmente con **Fase 4 (US2 — Diagnostica e Parità)**, **Fase 5 (US3 — Comandi `/`)**, **Fase 6 (US4 — Salvataggio e Caricamento `.calvino`)** e **Fase 7 (US5 — Integrità)**.
4. Chiudere con **Fase 8 (Audit Costituzionale e Quickstart)** prima di dichiarare conclusa la Tappa 2.

---

## Note

- Ogni attività `[P]` opera su file separati e non ha dipendenze su attività incomplete.
- Non modificare alcun file in `packages/nucleo/` né i file del sito legacy alla radice del repository.
- Eseguire `npm test` e `npm run typecheck` ad ogni checkpoint di fase per verificare subito eventuali regressioni sulla Tappa 1 o sulla Tappa 2.
