# Piano di Implementazione: Libreria Grafica in Italiano (`p5.js`)

**Branch**: `speckit-adoption` (Directory Specifica: `specs/003-libreria-grafica`) | **Data**: 2026-12-05 | **Specifica**: [spec.md](spec.md)

**Input**: Specifica della funzionalità da [specs/003-libreria-grafica/spec.md](spec.md) per la
Tappa 3 di [docs/visione.md](../../docs/visione.md) (incluse le decisioni `Q1: A` — namespace
`Grafica.*` — e `Q2: A` — animazione/eventi con funzioni di prima classe).

---

## Sintesi

Realizzare la **Tappa 3** di Calvino introducendo la libreria grafica bidimensionale e interattiva
**`Grafica`** interamente in italiano e basata su **`p5.js`** (stile Processing), mantenendo intatti
l'isolamento del nucleo unico e tutti i file del sito legacy:

- **`@calvino/nucleo`** (`packages/nucleo/src/grafica/`): estensione pura (zero dipendenze runtime,
  browser-safe) con firme statiche complete dell'oggetto `Grafica` nel controllore di tipi,
  catalogo di 19 colori italiani + RGB/grigi/hex, validazione di tutti i comandi e diagnostiche
  didattiche `GRA001`–`GRA009`, interfaccia astratta `DriverGrafico`, registratore headless
  `creaDriverGraficoRegistratore()` ed esecuzione protetta per fotogramma/evento su `SessioneCalvino`
  (con arresto automatico su errore o ciclo infinito).
- **`@calvino/web`** (`packages/web/src/grafica/`): integrazione di `p5.js` (v1.x stabile in
  modalità istanza) mediante `driverP5.ts` e un pannello tela integrato (`pannelloTela.ts`) che
  rimane nascosto finché non viene chiamata `Grafica.creaTela`, si affianca alla console su schermi
  ampi (o sopra su schermi stretti), espone controlli in italiano (`Pausa`/`Riprendi`, `Salva
  immagine`, `Chiudi tela`), isola gli eventi tastiera della tela dal prompt e si ripulisce
  automaticamente su `/azzera`, `/esegui` ed `/esci`.
- **`@calvino/cli`** (`packages/cli/src/`): collegamento al driver registratore headless di
  `@calvino/nucleo` così che `calvino <file.calvino>` e la console CLI validino i programmi grafici
  con le medesime diagnostiche italiane della console web, eseguano `stampa(...)` senza crash e
  mostrino un avviso chiaro in italiano per la visualizzazione della tela nella console web.

---

## Contesto Tecnico

**Linguaggio / Versione**: TypeScript 5.7 (`strict: true`, moduli ESM) + CSS standard su Node.js 22
LTS e browser moderni (ES2022)

**Dipendenze Principali**:
- Runtime `@calvino/nucleo`: nessuna (`dependencies: {}`, `types: []` — confermata zero dipendenza
  da `p5`, DOM o Node.js)
- Runtime `@calvino/cli`: `@calvino/nucleo` + moduli nativi Node.js LTS
- Runtime `@calvino/web`: `@calvino/nucleo` + **`p5` (`^1.11.3`)** (modalità istanza isolata)
- Sviluppo / Test: `typescript`, `vitest`, `vite`, `happy-dom`, `@types/node`, **`@types/p5`**

**Archiviazione**: Immagini PNG esportate localmente su richiesta dell'utente tramite pulsante
`Salva immagine` (`disegno.png`) + salvataggio/caricamento programmi `.calvino` già realizzati nella
Tappa 2

**Testing**: Vitest sul monorepo root (`vitest.config.ts`) con:
- test unitari della libreria grafica nel nucleo (`packages/nucleo/test/unit/grafica.test.ts`);
- suite automatica di programmi `.calvino` grafici validi e casi di errore `.errore.json`
  (`packages/nucleo/test/esempi/grafica.test.ts`);
- test CLI per programmi grafici validi ed errati (`packages/cli/test/cli.test.ts`);
- test DOM del pannello tela, ciclo `p5` mockato, errori in fotogramma e ciclo salva/carica/esegui
  (`packages/web/test/graficaWeb.test.ts`);
- verifica continua di tutte le suite delle Tappe 1 e 2 e di integrità del sito legacy

**Piattaforma Target**: Browser moderni (Chromium, Firefox, Safari) per la resa visiva `p5.js` e
Node.js 22 LTS per CLI e test automatici

**Tipo di Progetto**: Estensione coordinata del monorepo `packages/nucleo` + `packages/cli` +
`packages/web`

**Obiettivi di Prestazione**: Animazioni didattiche fluide (`>= 30 fps` fino a 50 forme per
fotogramma — `SC-004`) e arresto controllato in `< 1 s` in caso di errore o ciclo infinito in un
fotogramma; chiarezza e determinismo prima delle micro-ottimizzazioni (Principio IV)

**Vincoli**:
- Zero dipendenze da `p5` o DOM in `@calvino/nucleo` (`FR-010`, Principio III)
- Nessun errore o termine inglese di `p5.js` esposto all'utente finale (`FR-001`, `FR-013`)
- Pannello tela invisibile per sessioni non grafiche (`FR-011`, `SC-005`)
- Integrità integrale di tutti i file del sito legacy e di `calvino.zip` (`FR-015`, Principio VII)
- Rispetto assoluto del diritto d'autore su Italo Calvino (`FR-015`, Principio VI)

**Scala / Ambito**: Tappa 3 completa (`FR-001`–`FR-015`, `SC-001`–`SC-006`); esclusioni: 3D/WEBGL,
media esterni (immagini/audio/video/webcam), agenti NetLogo (Tappa 4), raccolta completa esempi e
*Cosmicomiche* (Tappa 5), plugin VS Code (Tappa 6), nuovo sito (Tappa 7)

---

## Controllo Costituzionale (Verifica Costituzionale)

*Verifica pre-ricerca e ri-verifica post-design rispetto a
[constitution.md](../../.specify/memory/constitution.md) v1.0.0.*

| Principio | Verifica Pre-Ricerca | Verifica Post-Design (Fase 1) | Evidenza nel Design |
|---|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | SUPERATO | SUPERATO | Intera API `Grafica.*` (39 funzioni), 19 colori italiani, controlli pannello tela (`Pausa`, `Riprendi`, `Salva immagine`, `Chiudi tela`), avviso CLI e codici diagnostici `GRA001`–`GRA009` 100% in italiano ([contracts/grafica-api.md](contracts/grafica-api.md)) |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | SUPERATO | SUPERATO | Nessuna classe/OOP esposta; `Grafica` è un oggetto semplice con funzioni tipizzate e callback di prima classe (`Grafica.anima`, `Grafica.suClickMouse`, ecc.) |
| **III. Unico Nucleo dell'Interprete** | SUPERATO | SUPERATO | Tutta la semantica, i tipi e le validazioni di `Grafica` risiedono in `@calvino/nucleo` (zero dipendenze), condivise identiche da `@calvino/web` (`driverP5`) e `@calvino/cli` (driver registratore) |
| **IV. Didattica Prima delle Prestazioni** | SUPERATO | SUPERATO | Gradi predefiniti (`ruota`, `arco`), colori per nome italiano con suggerimento refusi, controllo bilanciamento `salvaStile`/`iniziaForma`, arresto immediato al primo errore in animazione |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | SUPERATO | SUPERATO | Nuova suite automatica in `packages/nucleo/test/esempi/grafica/` con programmi `.calvino` grafici validi e casi di errore `.errore.json` verificati su riga, colonna, spiegazione e suggerimento |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | SUPERATO | SUPERATO | Zero brani, citazioni, parafrasi o immagini di Italo Calvino in specifica, piano, contratti, codice o programmi grafici di esempio |
| **VII. Sostituzione Groovy e Continuità del Sito** | SUPERATO | SUPERATO | Nessun riuso di `Calvino.groovy`; codice confinato in `packages/`; sito legacy e `calvino.zip` intatti e verificati da `integrita.test.ts` |
| **VIII. Artefatti Spec Kit in Italiano** | SUPERATO | SUPERATO | `spec.md`, `requirements.md`, `research.md`, `data-model.md`, `contracts/grafica-api.md`, `quickstart.md` e `plan.md` interamente in italiano |

**Esito Gate**: TUTTI I CONTROLLI SUPERATI (nessuna violazione; nessuna deroga richiesta).

---

## Struttura del Progetto

### Documentazione (questa specifica)

```text
specs/003-libreria-grafica/
├── spec.md                           # Specifica della Tappa 3 con chiarimenti Q1:A, Q2:A (/speckit-specify)
├── plan.md                           # Questo piano (/speckit-plan)
├── research.md                       # Decisioni architetturali (Fase 0)
├── data-model.md                     # Colori, ComandoGrafico, stato tela e transizioni (Fase 1)
├── quickstart.md                     # Guida rapida di validazione end-to-end (Fase 1)
├── checklists/
│   └── requirements.md               # Checklist di qualità della specifica
├── contracts/
│   └── grafica-api.md                # Firme Grafica.*, codici GRA001–GRA009, DriverGrafico, pannello tela (Fase 1)
└── tasks.md                          # Output futuro di /speckit-tasks
```

### Codice Sorgente (estensioni nei pacchetti del monorepo)

```text
.                                     # File del sito legacy (index.html, css/, js/, calvino.zip, ...) INTATTI
└── packages/
    ├── nucleo/                       # @calvino/nucleo — ZERO dipendenze runtime (browser-safe)
    │   ├── src/
    │   │   ├── index.ts              # Esporta tipi grafici e creaDriverGraficoRegistratore
    │   │   ├── diagnostica/
    │   │   │   └── tipi.ts           # OpzioniEsecuzione (+ driverGrafico, suErroreGrafico)
    │   │   ├── grafica/              # NUOVA cartella pura (zero DOM / zero p5)
    │   │   │   ├── tipiGrafica.ts    # ColoreCalvino, ComandoGrafico, EventoGrafico, DriverGrafico, StatoTelaNucleo
    │   │   │   ├── colori.ts         # 19 colori italiani, hex, grigi/RGB(A), validazione e suggerimenti GRA003/GRA004
    │   │   │   ├── registratore.ts   # creaDriverGraficoRegistratore() per test e CLI
    │   │   │   ├── tipiControllore.ts # Registrazione firme tipizzate di Grafica.* in AmbienteTipi
    │   │   │   └── libreriaGrafica.ts # Implementazione delle 39 funzioni native Grafica.* e validazioni GRA001–GRA009
    │   │   ├── tipi/
    │   │   │   └── controllore.ts    # Collega registraTipiGrafica(amb) in creaAmbienteTipiBase()
    │   │   ├── esecutore/
    │   │   │   ├── libreriaStandard.ts # Collega creaOggettoGrafica(statoGrafico) in creaAmbienteValoriBase()
    │   │   │   └── interprete.ts     # Esporta helper interno eseguiCallbackUtente(...) con budget passi/ricorsione isolato
    │   │   └── sessione/
    │   │       └── sessione.ts       # Aggiunge eseguiFotogramma, notificaEventoGrafico, statoGrafico, pausa/ripresa/chiusura
    │   └── test/
    │       ├── unit/
    │       │   └── grafica.test.ts   # Test unitari completi su tutte le 39 funzioni Grafica.*, colori, animazione ed eventi
    │       └── esempi/
    │           ├── grafica.test.ts   # Runner Vitest per esempi grafici validi ed errori .errore.json
    │           └── grafica/
    │               ├── validi/       # Programmi .calvino grafici di esempio (forme, colori, trasformazioni, animazione)
    │               └── errori/       # Programmi .calvino con errori GRA001–GRA009, tipo, ciclo infinito in animazione
    ├── cli/                          # @calvino/cli
    │   ├── src/
    │   │   ├── cli.ts                # Collega creaDriverGraficoRegistratore + avviso italiano se haCreatoTela()
    │   │   └── console.ts            # Collega creaDriverGraficoRegistratore + avviso italiano in console CLI
    │   └── test/
    │       └── cli.test.ts           # Esteso con esecuzione file grafico valido (avviso italiano) ed errato (diagnostica identica)
    └── web/                          # @calvino/web — unica dipendenza aggiuntiva: p5
        ├── package.json              # dependencies: "@calvino/nucleo", "p5"; devDependencies: "@types/p5"
        ├── src/
        │   ├── tipi.ts               # Aggiunge StatoPannelloTela e metodi pausa/ripresa/chiudiTela su ControlloreConsoleWeb
        │   ├── controllore.ts        # Collega DriverGrafico, errori da fotogramma (suErroreGrafico), pulizia su /azzera /esegui /esci
        │   ├── vistaDom.ts           # Integra il pannello tela nel layout responsivo (nascosto finché visibile === false)
        │   ├── montaConsole.ts       # Collega driver p5.js (o driver iniettato nei test) al controllore e al pannello tela
        │   ├── stili/
        │   │   └── tema.css          # Layout responsivo console + pannello tela (affiancato >=960px, impilato <960px)
        │   └── grafica/              # NUOVA cartella browser-only basata su p5.js
        │       ├── driverP5.ts       # Implementazione DriverGrafico su p5.js (instance mode, buffering setup, export PNG, eventi)
        │       └── pannelloTela.ts   # Componente DOM pannello tela (intestazione dimensioni, Pausa/Riprendi, Salva immagine, Chiudi tela, focus tastiera)
        └── test/
            ├── graficaWeb.test.ts    # Test DOM (happy-dom) pannello tela, animazione, errori fotogramma, /azzera, /salva→/carica→/esegui
            └── integrita.test.ts     # Aggiornato per verificare dependencies = ["@calvino/nucleo", "p5"] in @calvino/web
```

**Decisione sulla Struttura**: Estendere `@calvino/nucleo` con un modulo `grafica/` privo di
dipendenze e confinare `p5.js` in `packages/web/src/grafica/` mantiene inalterati tutti i vantaggi
architetturali delle Tappe 1 e 2: un solo interprete, zero duplicazione delle regole semantiche,
testabilità deterministica e veloce in Vitest e pronta estensibilità per `Agenti` nella Tappa 4
(che potrà riusare lo stesso schema astratto di driver grafico/simulazione).

---

## Tracciamento della Complessità

Nessuna violazione costituzionale presente: nessuna deroga richiesta.
