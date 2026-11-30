# Ricerca e Decisioni Architetturali: Tappa 1 (Nucleo del Linguaggio e CLI)

**Specifica**: [spec.md](spec.md)
**Data**: 2026-11-29

Questo documento raccoglie e motiva le decisioni tecniche adottate per l'implementazione della
Tappa 1 nel pieno rispetto della [Costituzione](../../.specify/memory/constitution.md) e dei vincoli
forniti dall'utente.

---

## 1. Struttura del monorepo con npm workspaces e isolamento del sito legacy

- **Decisione**: Configurare il repository come monorepo basato su **npm workspaces** nativo, con
  `package.json` e `tsconfig.base.json` nella radice e pacchetti separati sotto `packages/`:
  - `packages/nucleo` (`@calvino/nucleo`): nucleo puro dell'interprete;
  - `packages/cli` (`@calvino/cli`): eseguibile `calvino` e console interattiva su Node.js LTS;
  - predisposto per aggiungere nelle tappe successive `packages/web` (Tappa 2), eventuali moduli di
    libreria (`grafica`, `agenti` nelle Tappe 3–4) e `packages/vscode` (Tappa 6).
  Aggiungere un `.gitignore` nella radice per escludere `node_modules/`, `dist/`, `coverage/` e
  artefatti di build temporanei. Nessun file del sito attuale (`index.html`, `Webviewer-1.html`,
  `calvino.zip`, `calvino.pdf`, `Calvino.groovy`, `css/`, `js/`, `less/`, `img/`, `fonts/`,
  `font-awesome/`, `mail/`) viene modificato o spostato.
- **Razionale**: Rispetta il Principio III (un solo nucleo condiviso) e il Principio VII
  (sostituzione pulita di Groovy e integrità del sito attuale fino alla Tappa 7). Usa gli strumenti
  standard di Node.js LTS senza introdurre gestori di pacchetti esterni.
- **Alternative considerate**:
  - *Singolo pacchetto TypeScript*: scartata perché rende troppo facile importare accidentalmente
    API di Node.js nel nucleo e complica la pubblicazione/consumo separato in browser e VS Code.
  - *Strumenti di orchestrazione monorepo aggiuntivi (Turborepo, Nx, pnpm)*: scartati per
    semplicità e assenza di dipendenze superflue; con 2–5 pacchetti `npm workspaces` è sufficiente
    e più trasparente.

---

## 2. Interprete scritto interamente a mano (senza transpilazione JS né `eval`)

- **Decisione**: Realizzare una pipeline a quattro fasi scritte interamente a mano in TypeScript
  (`strict: true`):
  1. **Lexer (`lessico`)**: scansione carattere per carattere con supporto a lettere accentate
     italiane e Unicode (`\p{ID_Start}` / `\p{ID_Continue}`), stringhe singole, doppie e template
     interpolate `` `...${...}...` ``, commenti `//` e `/* */`, e tracciamento preciso di
     `(riga, colonna, offset, lunghezza)` per ogni token.
  2. **Parser (`sintassi`)**: parser a discesa ricorsiva per dichiarazioni e istruzioni, combinato
     con **Pratt parsing** (precedence climbing) per le espressioni, con disambiguazione esplicita
     di funzioni freccia `(a, b) => ...`, blocchi `{ ... }` vs oggetti `{ chiave: valore }`, e
     annotazioni di tipo opzionali.
  3. **Controllore semantico e di tipi (`tipi`)**: passaggio statico prima dell'esecuzione che
     verifica dichiarazioni, non riassegnabilità delle `costante`, inferenza vincolante sulle
     `variabile` (es. `variabile x = 10` fissa il tipo `numero`, come in TypeScript), scoping
     lessicale, divieto di costrutti OOP (`class`/`classe`, `this`/`questo`, `new`/`nuovo`,
     `extends`/`estende`, `implements`/`implementa`, `super`), uso improprio di `===`/`!==` e di
     `&&`/`||`/`!` (suggerendo `==`/`!=` e `e`/`o`/`non`), divieto di coercizioni implicite come
     `testo + numero`, e compatibilità delle annotazioni di tipo esplicite (`numero`, `testo`,
     `booleano`, `vuoto`, `nullo`, `qualsiasi`, `Lista<T>`/`T[]`, oggetti strutturali, tipi
     funzione, unioni `A | B`, alias `tipo`).
  4. **Interprete AST (`esecutore`)**: valutazione diretta dell'albero sintattico (tree-walking) con
     ambienti lessicali concatenati (chiusure), valutazione a cortocircuito di `e` e `o`, segnali
     interni controllati per `ritorna`, `interrompi`, `continua` e `lancia`, libreria standard
     italiana integrata (con `.inverti()` e `.ordina()` non mutanti su liste) e guardie
     configurabili di profondità massima di ricorsione e numero massimo di passi di esecuzione.
- **Razionale**: Aderisce al vincolo dell'utente (niente traduzione in JavaScript né `eval`), al
  Principio I (errori interamente in italiano con riga, colonna, spiegazione e suggerimento) e al
  Principio IV (chiarezza, semantica deterministica e assenza di comportamenti opachi come le
  coercizioni JS o `undefined`).
- **Alternative considerate**:
  - *Transpilazione in JavaScript + `eval`/`Function`*: esplicitamente esclusa; introduce problemi
    di sicurezza, rende difficile mappare con precisione gli errori a tempo di esecuzione sul codice
    Calvino e trascina dentro la semantica incoerente di JS.
  - *Generatori di parser (Peggy, ANTLR, Chevrotain)*: scartati perché aggiungono dipendenze
    runtime e rendono più complesso produrre messaggi di errore didattici su misura in italiano.

---

## 3. Garanzia di indipendenza da Node.js nel nucleo (portabilità browser)

- **Decisione**: Imporre l'indipendenza del nucleo sia a livello architetturale sia con verifiche
  automatiche:
  - `packages/nucleo/package.json` dichiara `"dependencies": {}` (zero dipendenze runtime);
  - `packages/nucleo/tsconfig.json` imposta `"lib": ["ES2022"]` e `"types": []`, escludendo del
    tutto `@types/node` dal grafo di compilazione;
  - ogni I/O (stampa con `stampa(...)`, lettura di sorgenti) avviene tramite callback o parametri
    passati dall'ospite (`OpzioniEsecuzione`);
  - un test automatico dedicato nella suite Vitest verifica che nessun file in `packages/nucleo/src`
    importi moduli `node:*` né faccia riferimento a globali Node-only (`process`, `Buffer`,
    `require`, `__dirname`).
- **Razionale**: Garantisce concretamente che `@calvino/nucleo` potrà essere importato dalla console
  web (Tappa 2) e dal plugin VS Code (Tappa 6) senza alcuna modifica.
- **Alternative considerate**:
  - *Polyfill browser (es. `buffer`, `process` via bundler)*: scartati perché nascondono dipendenze
    improprie e appesantiscono il bundle web.

---

## 4. Console interattiva CLI stile `agy` / `claude-cli` su Node.js LTS

- **Decisione**: Implementare `@calvino/cli` su **Node.js 22 LTS** usando solo le librerie standard
  di Node (`node:readline`, `node:fs/promises`, `node:path`, `node:util` con `styleText`) e senza
  dipendenze esterne di rendering terminale:
  - intestazione iniziale pulita e riconoscibile in italiano con nome, versione e comandi essenziali
    (`/aiuto`, `/esci`);
  - prompt distinto (`calvino ❯ `) e prompt di continuazione multiriga (`      ··· `);
  - palette semantica coerente (prompt, output `stampa(...)`, risultati valutati, messaggi di
    sistema, pannelli di errore con estratto sorgente e indicatore di colonna `^`), disattivata
    automaticamente se `NO_COLOR` è impostato o se lo stream non è un TTY;
  - flussi di ingresso/uscita iniettabili (`input`, `output`, `errorOutput`) per consentire test di
    integrazione deterministici e veloci in Vitest senza dipendere da pseudo-terminali instabili.
- **Razionale**: Riduce a zero le dipendenze runtime della CLI, sfrutta `util.styleText` nativo di
  Node.js 22 LTS, mantiene avvio rapidissimo (ben sotto 1 secondo per SC-005) e garantisce piena
  testabilità automatizzata.
- **Alternative considerate**:
  - *Ink (React per terminale)*: scartato perché aggiunge un intero runtime React alla CLI, complica
    l'output ridiretto/piped e appesantisce i test.
  - *Chalk / Picocolors / Commander*: non necessari dato il numero contenuto di opzioni CLI
    (`calvino [file]`, `--aiuto`/`-h`, `--versione`/`-v`) e il supporto nativo `util.styleText` in
    Node.js 22 LTS.

---

## 5. Stato della sessione interattiva, input multiriga e rollback atomico

- **Decisione**:
  - Esporre in `@calvino/nucleo` sia `SessioneCalvino` (stato persistente tra comandi interattivi)
    sia la funzione pura `eInputIncompleto(sorgente: string): boolean` basata sul lexer del nucleo
    (verifica bilanciamento di `()`, `[]`, `{}`, `${}` e commenti `/* */` non chiusi).
  - In `SessioneCalvino.valuta(...)` il controllo semantico/tipi e l'esecuzione operano su una vista
    transazionale dell'ambiente corrente: in caso di errore in qualsiasi fase, lo stato precedente
    della sessione rimane intatto.
  - Per `/esegui`, `SessioneCalvino.eseguiFile(...)` valuta il sorgente riletto dal disco su un
    ambiente completamente pulito e sostituisce lo stato della sessione solo se l'esecuzione ha
    successo (in caso di errore preserva lo stato precedente). In questo modo modificare e
    rieseguire un file `.calvino` non genera errori di ridichiarazione sulle `costante`.
  - Distinguere esplicitamente tra espressioni con valore (che la console mostra come risultato) e
    istruzioni/chiamate `vuoto` (dichiarazioni, cicli, `stampa(...)`), per le quali `haValore` è
    `false` così da non stampare `nullo` in console (FR-018).
- **Razionale**: Rende il comportamento della console prevedibile e condivisibile con la console web
  della Tappa 2 senza duplicare né il rilevamento multiriga né la gestione della sessione.
- **Alternative considerate**:
  - *Rilevamento multiriga nella CLI con conteggio grezzo di graffe*: scartato perché sbaglia su
    parentesi dentro stringhe o commenti e andrebbe poi duplicato nella Tappa 2.

---

## 6. Diagnostiche strutturate e suggerimenti intelligenti

- **Decisione**: Definire un catalogatore centralizzato delle diagnostiche in `@calvino/nucleo` con
  codici interni e testi esclusivamente in italiano semplice. Ogni diagnostica trasporta:
  - `categoria` (`"Errore lessicale" | "Errore di sintassi" | "Errore di tipo" | "Errore di esecuzione"`);
  - campi di posizione piatti: `origine`, `riga`, `colonna`, `lunghezza`;
  - `rigaCodice` (testo della riga interessata);
  - `messaggio` (cosa è successo);
  - `suggerimento` (come correggere).
  Integrare una funzione pura di distanza di Levenshtein per proporre nomi simili in caso di
  identificatori non dichiarati, proprietà inesistenti su oggetti o comandi `/` errati.
  Fornire inoltre `formattaDiagnosticaTesto(diagnostica)` come formattatore di testo semplice
  condiviso, che la CLI può arricchire con colori e la futura console web/VS Code potrà renderizzare
  usando i campi strutturati.
- **Razionale**: Soddisfa in modo rigoroso e verificabile i requisiti FR-012, FR-013, FR-014 e SC-003,
  mantenendo un solo punto di verità per tutti i messaggi di errore (Principio I e III).
- **Alternative considerate**:
  - *Eccezioni con sole stringhe di testo*: scartate perché non permettono a CLI, console web e
    plugin VS Code di evidenziare con precisione riga, colonna ed estensione.

---

## 7. Strategia di test con Vitest e programmi `.calvino` di esempio

- **Decisione**: Configurare **Vitest** nella radice del monorepo con supporto workspace per
  `packages/nucleo` e `packages/cli`, strutturando i test in tre livelli:
  1. **Unitari del nucleo** (`packages/nucleo/test/unit/`): copertura mirata di lexer, parser,
     controllo tipi, interprete, libreria standard, sessione/rollback, `eInputIncompleto`,
     Levenshtein e guardia di indipendenza da Node.js.
  2. **Programmi `.calvino` di esempio e casi di errore** (`packages/nucleo/test/esempi/`): file
     `.calvino` reali abbinati ai rispettivi output attesi (`.atteso.txt`) o specifiche di errore
     atteso (`.errore.json` con riga, colonna, categoria e parole chiave in italiano), eseguiti
     automaticamente contro il nucleo puro.
  3. **Integrazione CLI** (`packages/cli/test/`): esecuzione di file `.calvino` (incluso un campione
     degli stessi esempi), verifica di codici di uscita, flag `--aiuto`/`--versione`, sessioni
     interattive complete con tutti i comandi `/`, input multiriga, recupero errori e modalità senza
     colori.
- **Razionale**: Attua direttamente il Principio V della Costituzione e verifica SC-001..SC-007 ad
  ogni esecuzione di `npm test`.
- **Alternative considerate**:
  - *Node test runner nativo (`node:test`)*: scartato perché l'utente ha esplicitamente scelto
    Vitest, che offre inoltre supporto immediato per TypeScript e workspace multi-pacchetto.
