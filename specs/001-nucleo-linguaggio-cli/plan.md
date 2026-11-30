# Piano di Implementazione: Nucleo del Linguaggio Calvino e Interprete da Riga di Comando

**Branch**: `speckit-adoption` (Directory Specifica: `specs/001-nucleo-linguaggio-cli`) | **Data**: 2026-11-29 | **Specifica**: [spec.md](spec.md)

**Input**: Specifica della funzionalità da [specs/001-nucleo-linguaggio-cli/spec.md](spec.md) e
vincoli architetturali della Tappa 1 forniti dall'utente.

---

## Sintesi

Realizzare la **Tappa 1** di Calvino: un interprete completo scritto interamente a mano in
TypeScript (analizzatore lessicale, parser a discesa ricorsiva/Pratt, controllore semantico e di
tipi opzionali, interprete tree-walking dell'albero sintattico) senza traduzione in JavaScript né
`eval`, organizzato in un monorepo **npm workspaces** con due pacchetti separati:

- **`@calvino/nucleo`** (`packages/nucleo`): libreria pura TypeScript/ES2022 con zero dipendenze da
  Node.js e zero dipendenze runtime, pronta per essere eseguita senza modifiche sia nella CLI sia
  nella futura console web (Tappa 2) e nel plugin VS Code (Tappa 6);
- **`@calvino/cli`** (`packages/cli`): eseguibile `calvino` su Node.js LTS con esecuzione di file
  `.calvino` e console interattiva moderna nello stile di `agy` / `claude-cli` (prompt, colori con
  degradazione pulita, input multiriga e comandi `/aiuto`, `/carica`, `/esegui`, `/pulisci`,
  `/azzera`, `/esci`).

Tutti i test sono eseguiti con **Vitest**, includendo programmi `.calvino` di esempio con output
atteso e casi di errore verificati su riga, colonna, spiegazione e suggerimento in italiano. Tutto
il codice nuovo vive in cartelle proprie senza alterare alcun file del sito attuale né `calvino.zip`.

---

## Contesto Tecnico

**Linguaggio / Versione**: TypeScript 5.x (`strict: true`, moduli ESM) su Node.js 22 LTS (`>= 22.0.0`)

**Dipendenze Principali**:
- Runtime `@calvino/nucleo`: nessuna (`dependencies: {}`, solo libreria standard ES2022)
- Runtime `@calvino/cli`: `@calvino/nucleo` + moduli nativi Node.js LTS (`node:readline`, `node:fs/promises`, `node:path`, `node:util`)
- Sviluppo / Test (root): `typescript`, `vitest`, `@types/node` (vincolato a `@calvino/cli` e ai runner di test Vitest; escluso dal `tsconfig.json` di `@calvino/nucleo`, che compila esclusivamente `"include": ["src"]` con `"types": []`)

**Archiviazione**: File locali `.calvino` letti esclusivamente da `@calvino/cli` su disco (nessun database; `@calvino/nucleo` opera esclusivamente su testo in memoria)

**Testing**: Vitest (workspace root) con test unitari del nucleo, suite di programmi `.calvino` di esempio/errore sul nucleo isolato e test di integrazione della CLI con flussi I/O in memoria

**Piattaforma Target**:
- `@calvino/nucleo`: browser moderni + Node.js LTS (ES2022 puro, zero API di piattaforma)
- `@calvino/cli`: Linux, macOS e Windows con Node.js 22 LTS

**Tipo di Progetto**: Monorepo npm workspaces contenente una libreria interprete (`packages/nucleo`) e un'applicazione CLI con REPL interattiva (`packages/cli`)

**Obiettivi di Prestazione**: Esecuzione percepita istantanea per programmi didattici fino a 200 righe (`< 1s` da CLI, risposta immediata nella console interattiva — `SC-005`), privilegiando sempre chiarezza e determinismo rispetto alle micro-ottimizzazioni (Principio IV)

**Vincoli**:
- Nessuna traduzione in JavaScript, nessun `eval` / `new Function`
- Zero dipendenze da Node.js in `@calvino/nucleo` (verificato sia dal compilatore con `types: []` sia da un test automatico)
- 100% italiano esposto all'utente finale (parole chiave, tipi, libreria standard, errori, console)
- Integrità assoluta di tutti i file del sito legacy e di `calvino.zip` fino alla Tappa 7
- Rispetto integrale del diritto d'autore (nessun brano/parafrasi/immagine di Italo Calvino)

**Scala / Ambito**: Tappa 1 completa (`FR-001`–`FR-021`, `SC-001`–`SC-007`); predisposizione pulita del monorepo per `packages/web` (Tappa 2), librerie `grafica`/`agenti` (Tappe 3–4) e `packages/vscode` (Tappa 6)

---

## Controllo Costituzionale (Verifica Costituzionale)

*Verifica pre-ricerca e ri-verifica post-design rispetto a [constitution.md](../../.specify/memory/constitution.md) v1.0.0.*

| Principio | Verifica Pre-Ricerca | Verifica Post-Design (Fase 1) | Evidenza nel Design |
|---|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | SUPERATO | SUPERATO | Tabella lessicale 100% italiana (inclusi operatori logici `e`, `o`, `non` con errore didattico su `&&`/`||`/`!`), libreria standard italiana, catalogo diagnostiche centralizzato con `(riga, colonna, rigaCodice, messaggio, suggerimento)` in [contracts/nucleo-api.md](contracts/nucleo-api.md) |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | SUPERATO | SUPERATO | Grammatica EBNF in [contracts/grammatica-calvino.md](contracts/grammatica-calvino.md) copre costanti/variabili con inferenza di tipo vincolante, tipi opzionali, funzioni/chiusure e intercetta `class`/`classe`, `this`/`questo`, `new`/`nuovo`, `extends`/`estende`, `super` con errore didattico |
| **III. Unico Nucleo dell'Interprete** | SUPERATO | SUPERATO | Monorepo con `@calvino/nucleo` isolato (`dependencies: {}`, `types: []`, `"include": ["src"]`), condivisibile identico tra CLI, futura console web e futuro plugin VS Code |
| **IV. Didattica Prima delle Prestazioni** | SUPERATO | SUPERATO | Interprete AST scritto a mano senza coercizioni implicite (`testo + numero` vietato con suggerimenti), `==` stretto, `.inverti()`/`.ordina()` non mutanti su liste, errori espliciti per divisione per zero e indici fuori limiti, niente `undefined` né `↳ nullo` su `stampa(...)` |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | SUPERATO | SUPERATO | Runner Vitest dedicato in `packages/nucleo/test/esempi/` che esegue tutti i `.calvino` validi (output atteso) e tutti i `.calvino` errati (riga, colonna, categoria, spiegazione, suggerimento) |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | SUPERATO | SUPERATO | Zero brani, parafrasi o immagini di Italo Calvino in specifica, piano, contratti, codice o esempi di test |
| **VII. Sostituzione Groovy e Continuità del Sito** | SUPERATO | SUPERATO | Zero riuso di `Calvino.groovy`; codice nuovo confinato in `packages/` + file di configurazione workspace; sito legacy e `calvino.zip` intatti |
| **VIII. Artefatti Spec Kit in Italiano** | SUPERATO | SUPERATO | `spec.md`, `requirements.md`, `research.md`, `data-model.md`, `contracts/*.md`, `quickstart.md`, `tasks.md` e `plan.md` interamente redatti in italiano |

**Esito Gate**: TUTTI I CONTROLLI SUPERATI (nessuna violazione).

---

## Struttura del Progetto

### Documentazione (questa specifica)

```text
specs/001-nucleo-linguaggio-cli/
├── spec.md                           # Specifica della Tappa 1 (/speckit-specify)
├── plan.md                           # Questo piano (/speckit-plan)
├── research.md                       # Decisioni architetturali (Fase 0)
├── data-model.md                     # Modello dati, AST, tipi, diagnostiche, sessione (Fase 1)
├── quickstart.md                     # Guida rapida di validazione end-to-end (Fase 1)
├── checklists/
│   └── requirements.md               # Checklist di qualità della specifica
├── contracts/
│   ├── nucleo-api.md                 # Contratto API pubblica browser-safe di @calvino/nucleo
│   ├── cli-console.md                # Contratto comandi CLI e console interattiva
│   └── grammatica-calvino.md         # Grammatica EBNF e precedenze operatori
└── tasks.md                          # Output futuro di /speckit-tasks
```

### Codice Sorgente (radice del repository)

```text
.                                     # File del sito legacy (index.html, calvino.zip, ...) INTATTI
├── .gitignore                        # Esclude node_modules/, dist/, coverage/
├── package.json                      # Root monorepo ("workspaces": ["packages/*"], script build/test)
├── tsconfig.base.json                # Configurazione TypeScript strict ESM condivisa
├── vitest.config.ts                  # Configurazione Vitest per il workspace
└── packages/
    ├── nucleo/                       # @calvino/nucleo — ZERO dipendenze da Node.js (browser-safe)
    │   ├── package.json
    │   ├── tsconfig.json             # "include": ["src"], "lib": ["ES2022"], "types": [] (niente @types/node)
    │   ├── src/
    │   │   ├── index.ts              # Facciata pubblica (contratto nucleo-api.md)
    │   │   ├── versione.ts           # Costante VERSIONE_CALVINO
    │   │   ├── diagnostica/
    │   │   │   ├── tipi.ts           # Diagnostica, CategoriaErrore, IntervalloSorgente
    │   │   │   ├── catalogo.ts       # Costruttori messaggi didattici in italiano
    │   │   │   ├── formattatore.ts   # formattaDiagnosticaTesto
    │   │   │   └── suggerimenti.ts   # distanza di Levenshtein e suggerisciSimile
    │   │   ├── lessico/
    │   │   │   ├── token.ts          # TipoToken, Token, tabelle parole chiave e parole vietate OOP
    │   │   │   ├── lexer.ts          # Analizzatore lessicale scritto a mano (Unicode, template)
    │   │   │   └── completezza.ts    # eInputIncompleto per console multiriga
    │   │   ├── sintassi/
    │   │   │   ├── ast.ts            # Nodi AST (Programma, Istruzioni, Espressioni, Tipi)
    │   │   │   └── parser.ts         # Parser a discesa ricorsiva + Pratt parser espressioni
    │   │   ├── tipi/
    │   │   │   ├── rappresentazione.ts # TipoCalvino e formattazione nomi tipo in italiano
    │   │   │   ├── ambienteTipi.ts   # Ambienti lessicali di tipi e alias (con snapshot/rollback)
    │   │   │   └── controllore.ts    # Controllo semantico, mutabilità costanti, tipi opzionali
    │   │   ├── esecutore/
    │   │   │   ├── valori.ts         # ValoreCalvino, chiusure e formattaValore
    │   │   │   ├── ambiente.ts       # Ambiente runtime lessicale (con snapshot/rollback)
    │   │   │   ├── libreriaStandard.ts # stampa, inTesto/inNumero/inBooleano, chiavi/valori, intervallo, Matematica, metodi testo e lista
    │   │   │   └── interprete.ts     # Interprete tree-walking AST con guardie ricorsione/passi
    │   │   └── sessione/
    │   │       └── sessione.ts       # SessioneCalvino con valutazione transazionale e rollback
    │   └── test/
    │       ├── unit/                 # Test unitari per lexer, parser, tipi, interprete, libreria, portabilità browser
    │       └── esempi/               # Programmi .calvino validi (.atteso.txt) e casi di errore (.errore.json)
    └── cli/                          # @calvino/cli — Node.js 22 LTS
        ├── package.json              # bin: { "calvino": "./dist/bin.js" }, dep: "@calvino/nucleo"
        ├── tsconfig.json             # Estende tsconfig.base.json, abilita @types/node
        ├── src/
        │   ├── bin.ts                # Entry point eseguibile `calvino`
        │   ├── cli.ts                # Parsing argomenti (--aiuto, --versione, file, console)
        │   ├── tema.ts               # Colori semantici con util.styleText e supporto NO_COLOR/non-TTY
        │   ├── comandi.ts            # Gestione comandi /aiuto, /carica, /esegui, /pulisci, /azzera, /esci
        │   └── console.ts            # Console interattiva stile agy/claude-cli con multiriga e I/O iniettabile
        └── test/
            ├── cli.test.ts           # Test esecuzione file .calvino, codici uscita, --aiuto, --versione, errori I/O
            ├── console.test.ts       # Test sessione interattiva, comandi /, multiriga, rollback errori, NO_COLOR
            └── paritaNucleo.test.ts  # Verifica parità integrale di output e diagnostiche tra @calvino/nucleo isolato e @calvino/cli
```

**Decisione sulla Struttura**: Il monorepo `packages/nucleo` + `packages/cli` rispecchia
direttamente l'architettura prevista da [docs/visione.md](../../docs/visione.md) e dal Principio III:
nelle tappe future basterà aggiungere `packages/web` (Tappa 2), eventuali moduli di libreria
(`grafica` in Tappa 3 e `agenti` in Tappa 4) e `packages/vscode` (Tappa 6) come nuovi workspace che
importano `@calvino/nucleo`, senza mai toccare i file del sito legacy fino alla Tappa 7.

---

## Tracciamento della Complessità

Nessuna violazione costituzionale presente: nessuna deroga richiesta.
