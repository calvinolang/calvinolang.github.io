# Piano di Implementazione: Console Web di Calvino

**Branch**: `speckit-adoption` (Directory Specifica: `specs/002-console-web`) | **Data**: 2026-12-05 | **Specifica**: [spec.md](spec.md)

**Input**: Specifica della funzionalità da [specs/002-console-web/spec.md](spec.md) per la Tappa 2
di [docs/visione.md](../../docs/visione.md).

---

## Sintesi

Realizzare la **Tappa 2** di Calvino aggiungendo il pacchetto workspace **`@calvino/web`**
(`packages/web`) al monorepo esistente: una console web autonoma che replica fedelmente l'aspetto
e il modello conversazionale di `@calvino/cli` (riquadro di intestazione in italiano, prompt
`calvino ❯ `, continuazione multiriga `··· `, pannelli di errore didattici in italiano, cronologia
navigabile, comandi `/aiuto`, `/carica`, `/esegui`, `/salva`, `/pulisci`, `/azzera`, `/esci`, più
trascinamento file e scorciatoie discrete inferiori).

La console web:
- importa e utilizza **direttamente e senza alcuna modifica** il pacchetto `@calvino/nucleo` già
  realizzato e verificato browser-safe nella Tappa 1 (Principio III);
- è scritta in **TypeScript puro + CSS standard** senza framework UI a runtime, impacchettata con
  **Vite** (`devDependencies`) in un bundle statico 100% locale nel browser e progettata intorno a
  un controllore headless disaccoppiato dalla vista DOM e da un adattatore file iniettabile
  (`AdattatoreFile`), pronta sia per uso autonomo nella Tappa 2 sia per l'incorporazione nel sito
  della Tappa 7 tramite `montaConsoleWeb(contenitore, opzioni)`;
- consente di salvare un programma `.calvino` UTF-8 sul disco locale e di ricaricarlo da disco con
  piena compatibilità rispetto a `@calvino/cli`;
- mantiene **integralmente intatti** tutti i file del sito legacy alla radice del repository e
  `calvino.zip` fino alla Tappa 7 (Principio VII).

---

## Contesto Tecnico

**Linguaggio / Versione**: TypeScript 5.7 (`strict: true`, moduli ESM) + CSS standard (variabili
CSS semantiche), target ES2022 + DOM standard

**Dipendenze Principali**:
- Runtime `@calvino/web`: esclusivamente `@calvino/nucleo` (zero framework UI, zero librerie
  runtime esterne)
- Sviluppo / Build / Test (`devDependencies`): `vite` (dev server locale e build statico di
  `packages/web`), `happy-dom` (ambiente DOM leggero per i test Vitest della vista), oltre a
  `typescript` e `vitest` già presenti alla radice del monorepo

**Archiviazione**: File `.calvino` UTF-8 letti e salvati localmente sul disco dell'utente tramite
API standard del browser (`<input type="file">`, `Blob` + `<a download>`, drag-and-drop), senza
alcun database né server remoto

**Testing**: Vitest (configurazione root condivisa `vitest.config.ts`) con 5 suite dedicate in
`packages/web/test/`:
- test unitari/integrazione del controllore puro (Node);
- suite di parità 1:1 con gli esempi `.calvino` e casi di errore `.errore.json` di `@calvino/nucleo` (Node);
- suite di compatibilità round-trip con `@calvino/cli` (Node);
- test DOM reali con `happy-dom` (`vistaDom.test.ts`);
- test automatici di integrità del sito legacy e assenza di fork del nucleo (`integrita.test.ts`)

**Piattaforma Target**: Browser desktop e mobili moderni (Chromium, Firefox, Safari) in esecuzione
100% locale lato client

**Tipo di Progetto**: Nuovo pacchetto frontend nel monorepo npm workspaces (`packages/web`) con
applicazione autonoma (`packages/web/index.html`) e libreria esportabile (`montaConsoleWeb`) per la
Tappa 7

**Obiettivi di Prestazione**: Risposta percepita istantanea (`< 100 ms` per singolo comando e
programmi didattici fino a 200 righe — `SC-005`); arresto controllato di cicli/ricorsioni infinite
tramite le guardie di `@calvino/nucleo` senza bloccare la scheda del browser; chiarezza e
semplicità prima di micro-ottimizzazioni (Principio IV)

**Vincoli**:
- Zero modifiche a qualsiasi file di `packages/nucleo` (`FR-007`, `FR-015`, Principio III)
- Zero modifiche o rimozioni ai file del sito legacy (`index.html`, `Webviewer-1.html`, `css/`,
  `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`, `calvino.pdf`, `calvino.zip`) fino
  alla Tappa 7 (`FR-015`, Principio VII)
- 100% italiano esposto all'utente finale (`FR-002`, Principio I)
- Resa sicura come puro testo letterale (`textContent`, mai `innerHTML` per dati dinamici — `FR-006`)
- Rispetto integrale del diritto d'autore su Italo Calvino (`FR-017`, Principio VI)

**Scala / Ambito**: Tappa 2 completa (`FR-001`–`FR-018`, `SC-001`–`SC-006`); esclusioni esplicite:
grafica `p5.js` (Tappa 3), agenti stile NetLogo (Tappa 4), raccolta completa esempi e
*Cosmicomiche* (Tappa 5), plugin VS Code (Tappa 6), sostituzione del sito web (Tappa 7)

---

## Controllo Costituzionale (Verifica Costituzionale)

*Verifica pre-ricerca e ri-verifica post-design rispetto a
[constitution.md](../../.specify/memory/constitution.md) v1.0.0.*

| Principio | Verifica Pre-Ricerca | Verifica Post-Design (Fase 1) | Evidenza nel Design |
|---|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | SUPERATO | SUPERATO | Intera interfaccia, intestazione, comandi `/`, barra inferiore, pulsante di riavvio, messaggi di stato/errore I/O e pannelli diagnostici `(riga, colonna, Cosa è successo, Suggerimento)` interamente in italiano ([contracts/console-web.md](contracts/console-web.md)); verificato da `vistaDom.test.ts` |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | SUPERATO | SUPERATO | Semantica del linguaggio delegata integralmente a `@calvino/nucleo` senza estensioni o divergenze nella console web |
| **III. Unico Nucleo dell'Interprete** | SUPERATO | SUPERATO | `@calvino/web` importa direttamente `@calvino/nucleo` senza modificare alcun file in `packages/nucleo`; parità verificata automaticamente da `paritaNucleo.test.ts` e `integrita.test.ts` |
| **IV. Didattica Prima delle Prestazioni** | SUPERATO | SUPERATO | Architettura essenziale TypeScript puro + CSS senza framework complessi, nessun `↳ nullo` spurio, annullamento gentile (`Ctrl+C`/`Esc`), validazione chiara file binari/>1 MB, nessuna perdita di stato su errore |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | SUPERATO | SUPERATO | `paritaNucleo.test.ts` esegue automaticamente gli esempi `.calvino` validi e i casi di errore `.errore.json` della Tappa 1 nella console web; `compatibilitaCli.test.ts` verifica il ciclo completo salva/carica/esegui anche su `@calvino/cli` |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | SUPERATO | SUPERATO | Zero brani, citazioni, parafrasi ravvicinate o immagini di Italo Calvino in specifica, piano, contratti, codice, UI o test |
| **VII. Sostituzione Groovy e Continuità del Sito** | SUPERATO | SUPERATO | Tutto il nuovo codice risiede in `packages/web/`; nessun riuso di `Calvino.groovy`; sito legacy e `calvino.zip` intatti e verificati da `integrita.test.ts` |
| **VIII. Artefatti Spec Kit in Italiano** | SUPERATO | SUPERATO | `spec.md`, `requirements.md`, `research.md`, `data-model.md`, `contracts/console-web.md`, `quickstart.md` e `plan.md` interamente in italiano |

**Esito Gate**: TUTTI I CONTROLLI SUPERATI (nessuna violazione; nessuna deroga richiesta).

---

## Struttura del Progetto

### Documentazione (questa specifica)

```text
specs/002-console-web/
├── spec.md                           # Specifica della Tappa 2 (/speckit-specify)
├── plan.md                           # Questo piano (/speckit-plan)
├── research.md                       # Decisioni architetturali (Fase 0)
├── data-model.md                     # Stato sessione, trascrizione, programma salvabile, validazione file (Fase 1)
├── quickstart.md                     # Guida rapida di validazione end-to-end (Fase 1)
├── checklists/
│   └── requirements.md               # Checklist di qualità della specifica
├── contracts/
│   └── console-web.md                # Contratto visivo, comandi `/` e API pubblica di @calvino/web (Fase 1)
└── tasks.md                          # Output futuro di /speckit-tasks
```

### Codice Sorgente (radice del repository)

```text
.                                     # File del sito legacy (index.html, css/, js/, calvino.zip, ...) INTATTI
├── package.json                      # Aggiornamento minimo script build/typecheck + dev:web (workspaces già copre packages/*)
├── vitest.config.ts                  # Già rileva packages/*/test/**/*.test.ts e risolve @calvino/nucleo
└── packages/
    ├── nucleo/                       # @calvino/nucleo — INVARIATO (zero modifiche)
    ├── cli/                          # @calvino/cli — INVARIATO (usato anche nei test di compatibilità round-trip)
    └── web/                          # @calvino/web — NUOVO pacchetto Tappa 2
        ├── package.json              # dipendenza runtime unica: "@calvino/nucleo": "*"; script dev/build/preview
        ├── tsconfig.json             # Estende tsconfig.base.json, lib: ["ES2022", "DOM", "DOM.Iterable"], reference ../nucleo
        ├── vite.config.ts            # Configurazione Vite (base: "./", alias @calvino/nucleo, outDir: "dist")
        ├── index.html                # Pagina autonoma della console web in italiano (lang="it") per la Tappa 2
        ├── src/
        │   ├── index.ts              # Facciata pubblica esportabile (montaConsoleWeb, creaControlloreConsole, tipi)
        │   ├── main.ts               # Bootstrap pagina autonoma index.html
        │   ├── tipi.ts               # VoceTrascrizione, FileAttivo, StatoConsoleWeb, AdattatoreFile
        │   ├── nomiFile.ts           # Validazione e normalizzazione nome file per /salva e conteggio righe
        │   ├── cronologia.ts         # CronologiaComandi navigabile (capacità 200, ripristino bozza)
        │   ├── programmaSalvabile.ts # Accumulo deterministico codice valido della sessione per /salva
        │   ├── comandi.ts            # Protocollo comandi /aiuto, /carica, /esegui, /salva, /pulisci, /azzera, /esci + suggerimenti
        │   ├── controllore.ts        # Controllore headless della console web (usa @calvino/nucleo senza DOM)
        │   ├── fileBrowser.ts        # Adattatore browser: <input type="file"> (con cancel/UTF-8/1 MB) e Blob download
        │   ├── vistaDom.ts           # Rendering sicuro (textContent), tastiera, drag-and-drop, barra inferiore, riavvio
        │   ├── montaConsole.ts       # Funzione pubblica montaConsoleWeb(contenitore, opzioni)
        │   └── stili/
        │       └── tema.css          # Tema scuro coerente con CLI, riquadro intestazione, pannello errori, layout responsivo
        └── test/
            ├── controllore.test.ts   # Test completi controllore, comandi /, multiriga, cronologia, salvataggio, casi limite
            ├── paritaNucleo.test.ts  # Parità 1:1 su esempi .calvino e casi errore di packages/nucleo/test/esempi/
            ├── compatibilitaCli.test.ts # Ciclo salva → azzera → carica → esegui + verifica esecuzione in @calvino/cli
            ├── vistaDom.test.ts      # Test DOM (happy-dom): resa visiva, tastiera, drag-and-drop, sicurezza testo, /esci
            └── integrita.test.ts     # Verifica integrità sito legacy, calvino.zip e uso diretto di @calvino/nucleo
```

**Decisione sulla Struttura**: Il nuovo workspace `packages/web` mantiene una netta separazione
tra logica pura della console (`controllore.ts`, `comandi.ts`, `programmaSalvabile.ts`,
`cronologia.ts`, `nomiFile.ts`), adattatore I/O del browser (`fileBrowser.ts`) e strato di
presentazione DOM (`vistaDom.ts`, `tema.css`, `montaConsole.ts`). Questa architettura rispecchia la
struttura collaudata di `packages/cli`, assicura testabilità completa con Vitest senza modifiche a
`packages/nucleo`, protegge il sito legacy fino alla Tappa 7 e predispone un punto di montaggio
pulito (`montaConsoleWeb`) per l'integrazione nel futuro sito web.

---

## Tracciamento della Complessità

Nessuna violazione costituzionale presente: nessuna deroga richiesta.
