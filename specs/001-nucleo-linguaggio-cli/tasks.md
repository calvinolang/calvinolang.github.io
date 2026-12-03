# Elenco Attività: Nucleo del Linguaggio Calvino e Interprete da Riga di Comando (Tappa 1)

**Input**: Documenti di design da `specs/001-nucleo-linguaggio-cli/`
**Prerequisiti**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)
**Test**: Inclusi in modo obbligatorio per il Principio V della [Costituzione](../../.specify/memory/constitution.md) e `FR-021` (Vitest + programmi `.calvino` di esempio con output ed errori attesi).

**Organizzazione**: Le attività sono raggruppate per Storia Utente (`US1`–`US4`) in ordine di priorità così da consentire implementazione e verifica indipendenti di ciascun incremento.

## Formato: `[ID] [P?] [US#?] Descrizione con percorso file`

- **[P]**: Eseguibile in parallelo (file diversi, nessuna dipendenza da attività incomplete)
- **[US#]**: Storia Utente di appartenenza (`US1`, `US2`, `US3`, `US4`)
- I percorsi dei file fanno riferimento alla struttura monorepo definita in [plan.md](plan.md)

## Convenzioni di Percorso

- Monorepo **npm workspaces** nella radice del repository (`packages/nucleo`, `packages/cli`)
- I file del sito legacy (`index.html`, `Webviewer-1.html`, `calvino.zip`, `calvino.pdf`, `Calvino.groovy`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`) NON DEVONO essere modificati (Principio VII)

---

## Fase 1: Configurazione Iniziale (Infrastruttura Condivisa)

**Scopo**: Inizializzazione del monorepo npm workspaces, configurazione TypeScript strict ESM e Vitest senza toccare alcun file del sito legacy.

- [X] T001 Creare `.gitignore` nella radice del repository escludendo `node_modules/`, `dist/`, `coverage/` e file temporanei di build/test
- [X] T002 Configurare il workspace root in `package.json` con `"workspaces": ["packages/*"]`, `"type": "module"`, dipendenze di sviluppo (`typescript`, `vitest`, `@types/node`) e script (`build`, `typecheck`, `test`)
- [X] T003 [P] Creare la configurazione TypeScript condivisa (`strict: true`, target/module ESM `NodeNext`/`ES2022`) in `tsconfig.base.json`
- [X] T004 [P] Configurare il runner di test Vitest per i pacchetti del workspace in `vitest.config.ts`
- [X] T005 [P] Inizializzare il pacchetto browser-safe `@calvino/nucleo` con `"dependencies": {}` in `packages/nucleo/package.json` e `"include": ["src"]`, `"lib": ["ES2022"]`, `"types": []` in `packages/nucleo/tsconfig.json` (i test in `packages/nucleo/test/` girano tramite Vitest)
- [X] T006 [P] Inizializzare il pacchetto Node.js LTS `@calvino/cli` con `"bin": { "calvino": "./dist/bin.js" }` e dipendenza `"@calvino/nucleo"` in `packages/cli/package.json` e configurazione `@types/node` in `packages/cli/tsconfig.json`
- [X] T007 Installare le dipendenze del monorepo e verificare la compilazione vuota e l'avvio di Vitest eseguendo `npm install` nella radice del repository

**Checkpoint**: Monorepo pronto, `@calvino/nucleo` compilato senza `@types/node`, nessun file legacy alterato.

---

## Fase 2: Fondamenta (Prerequisiti Bloccanti per Tutte le Storie)

**Scopo**: Strutture dati condivise, diagnostica di base, definizioni lessicali, nodi AST, sistema di tipi e rappresentazione valori di `@calvino/nucleo`.

**⚠️ CRITICO**: Nessuna Storia Utente può iniziare prima del completamento di questa fase.

- [X] T008 [P] Definire la costante `VERSIONE_CALVINO` secondo [contracts/nucleo-api.md](contracts/nucleo-api.md) in `packages/nucleo/src/versione.ts`
- [X] T009 [P] Definire `Posizione`, `IntervalloSorgente`, `CategoriaErrore`, `Diagnostica`, `OpzioniEsecuzione`, `RisultatoVerifica` e `RisultatoEsecuzione` in `packages/nucleo/src/diagnostica/tipi.ts` rispettando i vincoli di [data-model.md](data-model.md) (`Posizione.riga`, `Posizione.colonna`, `Posizione.offset`, `IntervalloSorgente.riga`, `IntervalloSorgente.colonna`, `IntervalloSorgente.offset`, `IntervalloSorgente.lunghezza`, `IntervalloSorgente.origine`, `Diagnostica.codice`, `Diagnostica.categoria`, `Diagnostica.origine`, `Diagnostica.riga`, `Diagnostica.colonna`, `Diagnostica.lunghezza`, `Diagnostica.rigaCodice`, `Diagnostica.messaggio`, `Diagnostica.suggerimento`, `OpzioniEsecuzione.origine`, `OpzioniEsecuzione.suStampa`, `OpzioniEsecuzione.maxProfonditaRicorsione`, `OpzioniEsecuzione.maxPassiEsecuzione`, `RisultatoEsecuzione.successo`, `RisultatoEsecuzione.haValore`, `RisultatoEsecuzione.valore`, `RisultatoEsecuzione.stampe`, `RisultatoEsecuzione.errori`)
- [X] T010 [P] Implementare la distanza di Levenshtein e `suggerisciSimile` secondo [contracts/nucleo-api.md](contracts/nucleo-api.md) in `packages/nucleo/src/diagnostica/suggerimenti.ts`
- [X] T011 [P] Implementare `formattaDiagnosticaTesto` (testo pulito con categoria, riga/colonna, estratto sorgente con `^`, spiegazione e suggerimento) in `packages/nucleo/src/diagnostica/formattatore.ts` e il helper base di creazione `Diagnostica` riutilizzato dal catalogo in `T032`
- [X] T012 [P] Definire `TipoToken`, `Token` e le tabelle delle parole chiave italiane (incluse `e`, `o`, `non`), delle parole vietate OOP (`ParolaVietataOOP`) e dei token dedicati (`UguaglianzaStrettaJS`, `OperatoreLogicoJS`) in `packages/nucleo/src/lessico/token.ts` rispettando [data-model.md](data-model.md) (`Token.tipo`, `Token.lessema`, `Token.valore`, `Token.intervallo`)
- [X] T013 [P] Definire tutti i nodi AST (`Programma`, `NodoIstruzione`, `NodoEspressione`, `NodoTipo`) in `packages/nucleo/src/sintassi/ast.ts` rispettando i vincoli di [data-model.md](data-model.md) (`DichiarazioneVariabile.mutabile`, `DichiarazioneVariabile.inizializzatore`, `IstruzioneSe.ramoFalso`, `IstruzionePerIterazione.modalita`, `IstruzionePerIterazione.mutabile`, `IstruzioneRitorna.valore`, `IstruzioneProva.bloccoCattura`, `IstruzioneProva.bloccoInfine`, `Letterale.valore`, `Letterale.tipoLetterale`, `FunzioneEspressione.corpo`, `FunzioneEspressione.stile`, `EspressioneUnaria.operatore`, `EspressioneBinaria.operatore`, `Assegnazione.bersaglio`, `Assegnazione.operatore`, `TipoPrimitivo`, `TipoOggetto.campi`, `TipoFunzione.parametri`)
- [X] T014 [P] Implementare la rappresentazione dei tipi statici `TipoCalvino`, la compatibilità strutturale/unioni e la formattazione italiana dei nomi di tipo in `packages/nucleo/src/tipi/rappresentazione.ts` secondo [data-model.md](data-model.md) (`TipoCalvino`)
- [X] T015 [P] Implementare `ValoreCalvino` (chiusure, funzioni native, controllo numeri finiti, sentinella `vuoto`) e `formattaValore(valore, modalita)` in italiano in `packages/nucleo/src/esecutore/valori.ts` secondo [data-model.md](data-model.md) (`ValoreCalvino`)

**Checkpoint**: Fondamenta complete — tutte le strutture condivise del nucleo sono tipizzate e pronte per le Storie Utente.

---

## Fase 3: Storia Utente 1 - Scrivere ed eseguire un file `.calvino` da riga di comando (Priorità: P1) 🎯 MVP

**Obiettivo**: Permettere a un principiante di scrivere un programma `.calvino` completo (costanti, variabili, tipi opzionali, numeri, testi, booleani, liste, oggetti semplici, condizioni, cicli, funzioni nominate/anonime/freccia/chiusure, `e`/`o`/`non`, libreria standard italiana) ed eseguirlo da terminale con `calvino programma.calvino`.

**Verifica Indipendente**: Eseguire via Vitest i test unitari del nucleo, tutti i programmi `.calvino` di esempio in `packages/nucleo/test/esempi/validi/` e l'esecuzione CLI `calvino <file.calvino>` in `packages/cli/test/cli.test.ts`, verificando output esatto e codice di uscita `0`.

### Implementazione per Storia Utente 1

- [X] T016 [US1] Implementare l'analizzatore lessicale scritto a mano (Unicode/lettere accentate italiane, numeri, stringhe singole/doppie, template `` `...${...}...` ``, commenti `//` e `/* */`, tracciamento preciso di `IntervalloSorgente.riga`, `IntervalloSorgente.colonna`, `IntervalloSorgente.offset`, `IntervalloSorgente.lunghezza` da [data-model.md](data-model.md)) in `packages/nucleo/src/lessico/lexer.ts`
- [X] T017 [US1] Implementare il parser a discesa ricorsiva + Pratt parser per espressioni, dichiarazioni, annotazioni di tipo, disambiguazione funzioni freccia/oggetti/blocchi e precedenze di `e`, `o`, `non` secondo [contracts/grammatica-calvino.md](contracts/grammatica-calvino.md) in `packages/nucleo/src/sintassi/parser.ts`
- [X] T018 [P] [US1] Implementare `AmbienteTipi` con ambiti lessicali nidificati, alias `tipo` e supporto snapshot/rollback secondo [data-model.md](data-model.md) (`SessioneCalvino.ambienteTipi`) in `packages/nucleo/src/tipi/ambienteTipi.ts`
- [X] T019 [P] [US1] Implementare `AmbienteValori` runtime lessicale per chiusure con supporto snapshot/rollback secondo [data-model.md](data-model.md) (`SessioneCalvino.ambienteValori`) in `packages/nucleo/src/esecutore/ambiente.ts`
- [X] T020 [US1] Implementare il controllore semantico e di tipi opzionali (immutabilità `costante`, inferenza vincolante sulle `variabile`, controllo `DichiarazioneVariabile.inizializzatore` per variabili annotate non inizializzate e lettura prima dell'assegnazione, controllo contestuale su `IstruzioneRitorna.valore`/`interrompi`/`continua` secondo [data-model.md](data-model.md), compatibilità annotazioni, divieto coercizione `testo + numero`, controllo operandi `booleano` per `e`/`o`/`non` e condizioni) in `packages/nucleo/src/tipi/controllore.ts` (dipende da T017, T018)
- [X] T021 [US1] Implementare la libreria standard italiana della Tappa 1 (`stampa`, `inTesto`, `inNumero`, `inBooleano`, `chiavi`, `valori`, `intervallo`, `Matematica`, metodi su `testo` e metodi su `lista` con `.inverti()` e `.ordina()` non mutanti secondo [data-model.md](data-model.md)) in `packages/nucleo/src/esecutore/libreriaStandard.ts`
- [X] T022 [US1] Implementare l'interprete tree-walking dell'AST senza traduzione JS né `eval` (valutazione a cortocircuito di `e`/`o`, chiusura lessicale, `ritorna`/`interrompi`/`continua`/`prova`/`cattura`/`infine`/`lancia`, guardie `OpzioniEsecuzione.maxProfonditaRicorsione` e `OpzioniEsecuzione.maxPassiEsecuzione` da [data-model.md](data-model.md)) in `packages/nucleo/src/esecutore/interprete.ts` (dipende da T019, T021)
- [X] T023 [US1] Implementare la facciata pubblica iniziale (`esegui`, `verifica`, `formattaValore`, `formattaDiagnosticaTesto`, `suggerisciSimile`, `VERSIONE_CALVINO`) secondo [contracts/nucleo-api.md](contracts/nucleo-api.md) in `packages/nucleo/src/index.ts` (dipende da T016, T017, T020, T022)
- [X] T024 [P] [US1] Implementare il tema colori semantico della CLI con `node:util.styleText` e degradazione pulita per `NO_COLOR`/non-TTY secondo [contracts/cli-console.md](contracts/cli-console.md) in `packages/cli/src/tema.ts`
- [X] T025 [US1] Implementare il parsing argomenti (`calvino <file.calvino>`, `--aiuto`/`-h`, `--versione`/`-v`, codici uscita `0`/`1`/`2`, I/O iniettabile) in `packages/cli/src/cli.ts` e l'entry point eseguibile in `packages/cli/src/bin.ts` (dipende da T023, T024)

### Test per Storia Utente 1

- [X] T026 [P] [US1] Scrivere i test unitari dell'analizzatore lessicale (accenti italiani, numeri, stringhe, template, commenti, parole chiave `e`/`o`/`non`) in `packages/nucleo/test/unit/lexer.test.ts`
- [X] T027 [P] [US1] Scrivere i test unitari del parser (precedenze operatori, funzioni freccia, oggetti vs blocchi, cicli, `scegli`, `prova`/`cattura`, annotazioni di tipo) in `packages/nucleo/test/unit/parser.test.ts`
- [X] T028 [P] [US1] Scrivere i test unitari del controllore di tipi (inferenza vincolante `variabile`, alias `tipo`, unioni, compatibilità strutturale oggetti, tipi funzione) in `packages/nucleo/test/unit/tipi.test.ts`
- [X] T029 [P] [US1] Scrivere i test unitari dell'interprete e della libreria standard (chiusure, ricorsione, cortocircuito `e`/`o`, non-mutazione di `.inverti()` e `.ordina()`, `Matematica`, metodi `testo`/`lista`) in `packages/nucleo/test/unit/interprete.test.ts` e `packages/nucleo/test/unit/libreriaStandard.test.ts`
- [X] T030 [US1] Creare la batteria di programmi `.calvino` validi con relativi `.atteso.txt` in `packages/nucleo/test/esempi/validi/` (coprendo tutti i costrutti di `SC-002`: variabili/costanti, tipi opzionali, operatori `e`/`o`/`non`, condizioni, cicli, liste, oggetti, chiusure, funzioni di ordine superiore, ricorsione, `prova`/`cattura`, `Matematica`, identificatori accentati) e il runner Vitest automatico in `packages/nucleo/test/esempi/esempi.test.ts`
- [X] T031 [US1] Scrivere i test di integrazione della CLI (`calvino <file.calvino>`, file vuoto, file con solo commenti, file inesistente, `--aiuto`, `--versione`, opzioni sconosciute, `NO_COLOR`; le asserzioni sul layout stilizzato definitivo del pannello `stderr` sono completate dopo `T034`) in `packages/cli/test/cli.test.ts`

**Checkpoint MVP**: Storia Utente 1 completa e verificabile in modo indipendente — `calvino programma.calvino` funziona end-to-end su tutti i costrutti del linguaggio.

---

## Fase 4: Storia Utente 2 - Ricevere errori in italiano chiari e azionabili (Priorità: P1)

**Obiettivo**: Garantire che ogni errore lessicale, sintattico, di tipo, semantico, OOP vietato o a tempo di esecuzione produca una `Diagnostica` in italiano semplice con riga, colonna, estratto sorgente, spiegazione e suggerimento concreto, senza gergo inglese non tradotto né tracce tecniche interne.

**Verifica Indipendente**: Eseguire `packages/nucleo/test/unit/diagnostica.test.ts` e la suite di programmi errati `packages/nucleo/test/esempi/errori.test.ts`, verificando che il 100% delle categorie di errore di `SC-003` soddisfi tutti i vincoli di formato, posizione e italianità.

### Implementazione per Storia Utente 2

- [X] T032 [US2] Creare il catalogo centralizzato dei messaggi didattici in italiano (codici `LES*`, `SIN*`, `TIP*`, `ESE*`, `OOP*` per `Diagnostica.codice`, `Diagnostica.categoria`, `Diagnostica.messaggio`, `Diagnostica.suggerimento` in [data-model.md](data-model.md)) coprendo errori lessicali, sintattici, di tipo, inferenza `variabile`, riassegnazione `costante`, `testo + numero`, costrutti OOP esclusi (`class`/`classe`/`this`/`questo`/`new`/`nuovo`/`extends`/`estende`/`implements`/`implementa`/`super`), `===`/`!==`, `&&`/`||`/`!`, divisione/modulo per zero, indice fuori limiti, proprietà inesistente, `ritorna`/`interrompi`/`continua` fuori contesto e ricorsione/cicli infiniti in `packages/nucleo/src/diagnostica/catalogo.ts`
- [X] T033 [US2] Integrare il catalogo didattico e `suggerisciSimile` in tutte le fasi della pipeline del nucleo (`packages/nucleo/src/lessico/lexer.ts`, `packages/nucleo/src/sintassi/parser.ts`, `packages/nucleo/src/tipi/controllore.ts`, `packages/nucleo/src/esecutore/interprete.ts`, `packages/nucleo/src/esecutore/libreriaStandard.ts`) garantendo zero eccezioni grezze in inglese esposte all'utente
- [X] T034 [US2] Rifinire il pannello di formattazione errori su `stderr` (intestazione `✖`, numero riga, estratto sorgente con `^^^`, `Cosa è successo:`, `Suggerimento:`) secondo [contracts/cli-console.md](contracts/cli-console.md) in `packages/cli/src/tema.ts` e `packages/cli/src/cli.ts`

### Test per Storia Utente 2

- [X] T035 [P] [US2] Scrivere i test unitari per `suggerisciSimile`, `formattaDiagnosticaTesto` e il controllo di assenza di gergo inglese/tracce interne in `packages/nucleo/test/unit/diagnostica.test.ts`
- [X] T036 [US2] Creare i programmi `.calvino` intenzionalmente errati con specifiche attese `.errore.json` in `packages/nucleo/test/esempi/errori/` (coprendo 100% delle categorie di `SC-003`: stringa/commento non chiuso, parentesi mancante, `costante` riassegnata, `variabile` cambiata di tipo, `variabile` letta prima dell'inizializzazione, `testo + numero`, `class`/`classe`/`this`/`new`, `===`/`!==`, `&&`/`||`/`!`, variabile con refuso + suggerimento, divisione/modulo per zero, indice fuori limiti, proprietà inesistente con suggerimento, ricorsione infinita, ciclo infinito `mentre (vero) {}`) e il runner Vitest in `packages/nucleo/test/esempi/errori.test.ts`

**Checkpoint**: Storie Utente 1 e 2 entrambe complete e verificabili — il linguaggio e l'intera diagnostica didattica in italiano sono coperti da esempi e test di errore.

---

## Fase 5: Storia Utente 3 - Usare la console interattiva con `calvino` (Priorità: P2)

**Obiettivo**: Offrire la console interattiva moderna (`calvino` senza argomenti) nello stile di `agy` / `claude-cli`, con stato persistente, input multiriga, rollback atomico su errore, assenza di `↳ nullo` su `stampa(...)` e comandi `/aiuto`, `/carica`, `/esegui` (rilettura da disco + reset atomico), `/pulisci`, `/azzera`, `/esci`.

**Verifica Indipendente**: Eseguire `packages/nucleo/test/unit/sessione.test.ts` e `packages/cli/test/console.test.ts` con flussi I/O simulati verificando tutti i comandi `/`, multiriga, persistenza stato, rollback su errore, modifica + secondo `/esegui`, `Ctrl+C`/`Ctrl+D` e `NO_COLOR`.

### Implementazione per Storia Utente 3

- [X] T037 [P] [US3] Implementare la funzione pura `eInputIncompleto(sorgente)` basata sul lexer del nucleo (bilanciamento `()`, `[]`, `{}`, `${}` e commenti `/* */`) secondo [contracts/nucleo-api.md](contracts/nucleo-api.md) in `packages/nucleo/src/lessico/completezza.ts`
- [X] T038 [P] [US3] Implementare `SessioneCalvino` (`creaSessione`, `valuta` con rollback atomico, `eseguiFile` con ambiente pulito e sostituzione atomica su successo, `verifica`, `azzera`, `elencoSimboliUtente`, gestione `RisultatoEsecuzione.haValore` per evitare `↳ nullo` su `stampa(...)` e dichiarazioni secondo [data-model.md](data-model.md) e [contracts/nucleo-api.md](contracts/nucleo-api.md)) in `packages/nucleo/src/sessione/sessione.ts`
- [X] T039 [US3] Esportare `creaSessione`, `eInputIncompleto` e il tipo `SessioneCalvino` nella facciata pubblica in `packages/nucleo/src/index.ts` (dipende da T037, T038)
- [X] T040 [US3] Implementare il gestore dei comandi `/` (`/aiuto`, `/carica <percorso>` con funzione isolata `verifica(...)` e preservazione del file attivo su errore, `/esegui [percorso]` con rilettura dal disco e `sessione.eseguiFile`, `/pulisci`, `/azzera`, `/esci`, suggerimento comandi simili tramite `suggerisciSimile`, stato `StatoConsole.fileCaricato` da [data-model.md](data-model.md)) secondo [contracts/cli-console.md](contracts/cli-console.md) in `packages/cli/src/comandi.ts` (dipende da T039)
- [X] T041 [US3] Implementare la console interattiva `avviaConsole` nello stile `agy`/`claude-cli` (intestazione, prompt `calvino ❯ ` e continuazione `      ··· `, input multiriga con `eInputIncompleto`, cronologia `↑`/`↓`, `Ctrl+C` per annullare blocco, `Ctrl+D` per uscita ordinata, iniezione I/O per testabilità) secondo [contracts/cli-console.md](contracts/cli-console.md) in `packages/cli/src/console.ts` (dipende da T024, T040)
- [X] T042 [US3] Collegare l'avvio della console interattiva quando `calvino` è invocato senza argomenti in `packages/cli/src/cli.ts` (dipende da T041)

### Test per Storia Utente 3

- [X] T043 [P] [US3] Scrivere i test unitari di `eInputIncompleto` e `SessioneCalvino` (stato persistente, rollback atomico su errore di sintassi/tipo/esecuzione, `eseguiFile` atomico su successo e rollback su errore, `haValore` su espressioni vs `stampa(...)` e dichiarazioni, `azzera`, `elencoSimboliUtente`) in `packages/nucleo/test/unit/sessione.test.ts`
- [X] T044 [US3] Scrivere i test di integrazione della console interattiva (intestazione, valutazione espressioni, assenza di `↳ nullo`, input multiriga, `/aiuto`, `/carica`, `/esegui` con modifica file su disco e seconda esecuzione senza errore di ridichiarazione, `/esegui` senza file caricato, comando `/` sconosciuto con suggerimento, `/pulisci`, `/azzera`, `/esci`, recupero dopo errore, `NO_COLOR`, `Ctrl+C`/`Ctrl+D`) in `packages/cli/test/console.test.ts`

**Checkpoint**: Storie Utente 1, 2 e 3 tutte funzionanti e verificabili in modo indipendente.

---

## Fase 6: Storia Utente 4 - Portabilità del nucleo per la futura console web (Priorità: P2)

**Obiettivo**: Certificare con verifiche automatiche e a tempo di compilazione che `@calvino/nucleo` è 100% privo di dipendenze da Node.js, filesystem, terminale e colori, e produce risultati identici alla CLI quando invocato in isolamento.

**Verifica Indipendente**: Compilazione strict di `packages/nucleo` senza `@types/node` ed esecuzione di `packages/nucleo/test/unit/portabilitaBrowser.test.ts` che verifica assenza di import `node:*`/globali Node-only e parità integrale con la CLI (`SC-006`).

### Implementazione e Verifica per Storia Utente 4

- [X] T045 [US4] Finalizzare gli export ESM puliti (`"exports"`, `"types"`, `"sideEffects": false`) in `packages/nucleo/package.json` e verificare la compilazione isolata browser-safe di `packages/nucleo/tsconfig.json` (`"include": ["src"]`, `"lib": ["ES2022"]`, `"types": []`)
- [X] T046 [US4] Scrivere la suite di verifica portabilità browser in `packages/nucleo/test/unit/portabilitaBrowser.test.ts` (scansione automatica di tutti i file in `packages/nucleo/src/` contro import `node:*` e globali Node-only `process`/`Buffer`/`require`/`__dirname`/`__filename`, più esecuzione isolata con callback `suStampa`) e il test di parità integrale di output e diagnostiche tra nucleo isolato e CLI in `packages/cli/test/paritaNucleo.test.ts`

**Checkpoint**: Tutte e 4 le Storie Utente sono complete e verificate; `@calvino/nucleo` è pronto per la Tappa 2 senza modifiche.

---

## Fase 7: Rifinitura e Controlli Trasversali

**Scopo**: Verifiche trasversali di prestazioni (`SC-005`), conformità costituzionale (diritto d'autore e integrità file legacy `SC-007`) e validazione completa di [quickstart.md](quickstart.md).

- [X] T047 [P] Aggiungere un test di prestazioni in `packages/nucleo/test/unit/prestazioni.test.ts` che verifica l'esecuzione ben sotto 1 secondo di un programma Calvino didattico di ~200 righe (`SC-005`)
- [X] T048 Verificare l'integrità integrale dei file del sito legacy e di `calvino.zip`, effettuare l'audit di conformità al Principio VI (zero brani/parafrasi/immagini di Italo Calvino nei nuovi file) ed eseguire tutti gli scenari di validazione end-to-end in `specs/001-nucleo-linguaggio-cli/quickstart.md` (`npm run build`, `npm test`, `calvino <file>`, console interattiva)

---

## Dipendenze e Ordine di Esecuzione

### Dipendenze tra Fasi

- **Fase 1 (Setup)**: nessuna dipendenza — avvio immediato.
- **Fase 2 (Fondamenta)**: dipende dalla Fase 1 — **blocca** tutte le Storie Utente.
- **Fase 3 (US1 - P1 🎯 MVP)**: dipende dalla Fase 2.
- **Fase 4 (US2 - P1)**: dipende dalla pipeline di US1 (arricchisce e completa il catalogo diagnostico su tutte le fasi e la formattazione errori CLI).
- **Fase 5 (US3 - P2)**: dipende dalla Fase 2 e dal nucleo di US1/US2 (aggiunge `completezza`, `SessioneCalvino`, `comandi.ts` e `console.ts`).
- **Fase 6 (US4 - P2)**: dipende dal completamento del nucleo (`US1`–`US3`) per validare tutti i moduli esportati.
- **Fase 7 (Rifinitura)**: dipende dal completamento di tutte le Storie Utente (`US1`–`US4`).

### Opportunità di Parallelismo

- **Fase 1**: `T003`, `T004`, `T005`, `T006` eseguibili in parallelo dopo `T002`.
- **Fase 2**: `T008`–`T015` sono tutti su file distinti ed eseguibili in parallelo.
- **Fase 3 (US1)**: `T018`, `T019`, `T024` eseguibili in parallelo mentre si completa il parser; test `T026`–`T029` eseguibili in parallelo.
- **Fase 4 (US2)**: `T035` in parallelo con la preparazione dei file `.calvino` di `T036`.
- **Fase 5 (US3)**: `T037` e `T038` in parallelo; `T043` in parallelo con lo sviluppo finale della CLI (`T041`–`T042`).

### Esempio di Esecuzione Parallela: Fase 2 (Fondamenta)

```text
In parallelo:
- T008: packages/nucleo/src/versione.ts
- T009: packages/nucleo/src/diagnostica/tipi.ts
- T010: packages/nucleo/src/diagnostica/suggerimenti.ts
- T011: packages/nucleo/src/diagnostica/formattatore.ts
- T012: packages/nucleo/src/lessico/token.ts
- T013: packages/nucleo/src/sintassi/ast.ts
- T014: packages/nucleo/src/tipi/rappresentazione.ts
- T015: packages/nucleo/src/esecutore/valori.ts
```

### Esempio di Esecuzione Parallela: Test Storia Utente 1

```text
In parallelo:
- T026: packages/nucleo/test/unit/lexer.test.ts
- T027: packages/nucleo/test/unit/parser.test.ts
- T028: packages/nucleo/test/unit/tipi.test.ts
- T029: packages/nucleo/test/unit/interprete.test.ts + libreriaStandard.test.ts
```

---

## Strategia di Implementazione

### Strategia MVP-First (Incremento 1 = US1)

1. Completare **Fase 1 (Setup)** e **Fase 2 (Fondamenta)**.
2. Completare **Fase 3 (US1)**: a questo checkpoint esiste già un interprete Calvino completo eseguibile con `calvino programma.calvino` e verificato da programmi di esempio.
3. Completare **Fase 4 (US2)**: diagnostica didattica completa in italiano su tutte le categorie di errore.
4. Completare **Fase 5 (US3)**: console interattiva moderna con `/aiuto`, `/carica`, `/esegui`, `/pulisci`, `/azzera`, `/esci`.
5. Completare **Fase 6 (US4)** e **Fase 7 (Rifinitura)**: certificazione portabilità browser, prestazioni, integrità sito legacy e validazione `quickstart.md`.

---

## Verifica di Conformità Costituzionale

Verifica esplicita del presente elenco di attività rispetto alla [Costituzione](../../.specify/memory/constitution.md) (v1.0.0):

| Principio | Esito | Task di Attuazione e Verifica |
|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | CONFORME | `T009`–`T012`, `T021`, `T032`–`T036`, `T040`–`T041` |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | CONFORME | `T012`–`T014`, `T016`–`T020`, `T022`, `T027`–`T028`, `T032`, `T036` |
| **III. Unico Nucleo dell'Interprete** | CONFORME | `T005`, `T023`, `T039`, `T045`–`T046` |
| **IV. Didattica Prima delle Prestazioni** | CONFORME | `T015`, `T020`–`T022`, `T032`, `T038`, `T047` |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | CONFORME | `T004`, `T026`–`T031`, `T035`–`T036`, `T043`–`T044`, `T046` |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | CONFORME | `T048` (audit su tutti i file nuovi, esempi e test) |
| **VII. Sostituzione Groovy e Continuità del Sito** | CONFORME | `T001`–`T007`, `T048` (nessuna modifica a sito legacy né `calvino.zip`) |
| **VIII. Artefatti Spec Kit in Italiano** | CONFORME | Intero `tasks.md` e tutti i documenti collegati redatti in italiano |

---

## Phase 8: Convergence

- [X] T049 CRITICAL: Aggiungere test automatici per `.perOgni(fn)` in `packages/nucleo/test/unit/libreriaStandard.test.ts` ed estendere i programmi `.calvino` + `.atteso.txt` in `packages/nucleo/test/esempi/validi/` per coprire il 100% dei costrutti e della libreria standard della Tappa 1 (`.minuscolo()`, `.lunghezza`, `testo[i]`, `.rimuoviUltimo()`, `.perOgni()`, `.contiene()`, `.ordina(confronto)`, `lista[i]` lettura/scrittura, `Matematica.seno`/`coseno`/`tangente`/`logaritmo`/`casuale`, `T[]`, `vuoto`/`qualsiasi`, `campo?: T`, `/* */`, `'...'`, `/`, `-=`/`*=`/`/=`, fall-through di `scegli`, `cattura` di errori a tempo di esecuzione) per Constitution V / FR-021 / SC-002 (missing)
- [X] T050 CRITICAL: Rendere `clonaValoreSuperficiale` in `packages/nucleo/src/esecutore/ambiente.ts` resistente a liste e oggetti autoreferenziali tramite `WeakMap` per evitare crash JS `RangeError` non gestiti in `sessione.valuta(...)` e aggiungere un test di regressione in `packages/nucleo/test/unit/sessione.test.ts` per Constitution I / FR-013 (contradicts)
- [X] T051 Correggere `IstruzioneScegli` in `packages/nucleo/src/esecutore/interprete.ts` affinché il fall-through dall'ultimo `caso` abbinato senza `interrompi` esegua anche il ramo `predefinito:` secondo la semantica TypeScript e aggiungere un test dedicato in `packages/nucleo/test/unit/interprete.test.ts` per FR-001 / data-model.md (contradicts)
- [X] T052 Salvare e azzerare `profonditaCicli` e `profonditaScegli` durante il controllo dei corpi di `DichiarazioneFunzione` e `FunzioneEspressione` in `packages/nucleo/src/tipi/controllore.ts` affinché `interrompi`/`continua` in funzioni annidate dentro cicli producano `TIP008` invece di errori a tempo di esecuzione, con test unitari in `packages/nucleo/test/unit/tipi.test.ts` per FR-003 / data-model.md (partial)
- [X] T053 Rifiutare staticamente in `packages/nucleo/src/tipi/controllore.ts` le assegnazioni di proprietà su tipi non-oggetto (es. `lista.lunghezza = 5`, `"abc".lunghezza = 1`) emettendo una diagnostica didattica in italiano e aggiungere test unitari in `packages/nucleo/test/unit/tipi.test.ts` per FR-003 (partial)
- [X] T054 Verificare l'esistenza della proprietà prima delle assegnazioni composte (`+=`, `-=`, `*=`, `/=`) su oggetti in `packages/nucleo/src/esecutore/interprete.ts` emettendo `ESE003` (`erroreProprietaInesistente`) con `suggerisciSimile` invece di `TIP005` su `nullo`, con test in `packages/nucleo/test/unit/interprete.test.ts` per FR-012 / FR-014 / data-model.md (partial)
- [X] T055 Riutilizzare in `packages/nucleo/src/tipi/controllore.ts` i tipi degli argomenti già valutati nel ciclo di `Chiamata` per l'affinamento di `.mappa(...)` e `.riduci(...)` (limitato ai ricevitori di tipo `lista`) evitando diagnostiche duplicate sugli argomenti errati, con test in `packages/nucleo/test/unit/tipi.test.ts` per FR-012 / FR-003 (partial)
- [X] T056 Calcolare lo stato TTY/colori della console interattiva da `output.isTTY && input.isTTY` (inoltrando `env` a `avviaConsole`) in `packages/cli/src/cli.ts` e `packages/cli/src/console.ts` affinché `stdout` ridiretto non riceva codici ANSI anche quando `stderr` è TTY, con test in `packages/cli/test/console.test.ts` per FR-016 / contracts/cli-console.md (partial)
- [X] T057 Estendere `packages/cli/test/console.test.ts` per coprire `Ctrl+C` (`SIGINT`) su riga singola e blocco multiriga, `/carica` senza argomento o su file non valido (con preservazione di sessione e file attivo precedente), `/esegui <percorso>` esplicito e rollback di `/esegui` su file errato per FR-017 / SC-004 / T044 (partial)
- [X] T058 Rimuovere il termine inglese `AND` dal suggerimento di `LES003` in `packages/nucleo/src/diagnostica/catalogo.ts` usando una formulazione interamente italiana per FR-013 (partial)
