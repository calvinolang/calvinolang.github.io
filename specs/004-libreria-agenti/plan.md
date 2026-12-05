# Piano di Implementazione: Libreria per Simulazioni ad Agenti in Italiano (stile NetLogo)

**Branch**: `speckit-adoption` (Directory Specifica: `specs/004-libreria-agenti`) | **Data**: 2026-12-05 | **Specifica**: [spec.md](spec.md)

**Input**: Specifica della funzionalità da [specs/004-libreria-agenti/spec.md](spec.md) per la
Tappa 4 di [docs/visione.md](../../docs/visione.md).

---

## Sintesi

Realizzare la **Tappa 4** di Calvino introducendo la libreria di programmazione e simulazione ad
agenti **`Agenti`** in italiano nello stile di **NetLogo**, integrata nell'unico nucleo puro di
Calvino, visualizzata in tempo reale nella console web riutilizzando `p5.js` (caricamento lazy) ed
eseguibile in modo 100% deterministico da riga di comando e nei test automatici:

- **`@calvino/nucleo`** (`packages/nucleo/src/agenti/`): motore puro a zero dipendenze runtime
  (griglia di celle, diffusione conservativa a doppio buffer, evaporazione, agenti mobili con
  specie, penna, proprietà personalizzate, vicinati, `chiedi` in ordine casuale Fisher-Yates,
  generatore casuale riproducibile Mulberry32 con `semeCasuale`, riutilizzo di `colori.ts` della
  Tappa 3, controllo tipi statico e diagnostiche `AGE001`–`AGE010`, `DriverAgenti` astratto e
  `creaDriverAgentiRegistratore()`).
- **`@calvino/web`** (`packages/web/src/agenti/`): `driverAgentiP5.ts` (istanza `p5.js` isolata
  caricata dinamicamente solo quando si crea un mondo) e `pannelloMondo.ts` (nascosto per programmi
  non ad agenti, barra `Mondo L × A · Passo P · Agenti: N`, controlli `Avvia`/`Pausa`, `Passo
  singolo`, `Salva immagine`, `Chiudi mondo`, coordinamento pulito con `Grafica` e pulizia su
  `/azzera`, `/esegui` ed `/esci`).
- **`@calvino/cli`** (`packages/cli/src/`): collegamento a `creaDriverAgentiRegistratore()` per
  eseguire in modo deterministico tutte le simulazioni e `Agenti.eseguiPassi(n)` da terminale con
  gli stessi controlli/diagnostiche della console web e nota chiara in italiano.

---

## Contesto Tecnico

**Linguaggio / Versione**: TypeScript 5.7 (`strict: true`, moduli ESM) + CSS standard su Node.js 22
LTS e browser moderni (ES2022)

**Dipendenze Principali**:
- **Nessuna nuova dipendenza nel monorepo**:
  - `@calvino/nucleo`: `dependencies: {}` (zero dipendenze runtime, `types: []`)
  - `@calvino/cli`: `@calvino/nucleo` + moduli nativi Node.js LTS
  - `@calvino/web`: `@calvino/nucleo` + `p5` (`^1.11.3`, già installato nella Tappa 3, caricato
    dinamicamente via `import("p5")`)

**Archiviazione**: Esportazione PNG della simulazione (`simulazione.png`) + salvataggio/caricamento
file `.calvino` della Tappa 2

**Testing**: Vitest (`vitest.config.ts`) + `happy-dom` con:
- test unitari in `packages/nucleo/test/unit/agenti.test.ts`;
- suite di simulazioni `.calvino` deterministiche e 12 casi di errore `.errore.json` in
  `packages/nucleo/test/esempi/agenti/` + `packages/nucleo/test/esempi/agenti.test.ts`;
- estensione di `packages/cli/test/cli.test.ts` per esecuzione deterministica e nota italiana;
- test DOM `happy-dom` in `packages/web/test/agentiWeb.test.ts`;
- verifica continua di tutte le suite delle Tappe 1–3, portabilità nucleo e integrità sito legacy

**Piattaforma Target**: Browser moderni (Chromium, Firefox, Safari) e Node.js 22 LTS

**Tipo di Progetto**: Estensione coordinata del monorepo `packages/nucleo` + `packages/cli` +
`packages/web`

**Obiettivi di Prestazione**: Simulazione didattica `30×30` con `100` agenti e diffusione fluida
(`>= 15` passi al secondo nella console web — `SC-005`), risposta istantanea su `Passo singolo`,
arresto in `< 1 s` su errore o ciclo infinito in `adOgniPasso`

**Vincoli**:
- Zero dipendenze runtime aggiunte in `@calvino/nucleo` (`FR-008`, Principio III)
- Nessuna classe/OOP (`class`, `this`, `new`) esposta agli utenti (`FR-002`, Principio II)
- 100% italiano in API, controlli pannello ed errori (`FR-001`, `FR-011`, Principio I)
- Piena integrità del sito legacy e di `calvino.zip` (`FR-013`, Principio VII)
- Rispetto integrale del diritto d'autore su Italo Calvino (`FR-013`, Principio VI)

**Scala / Ambito**: Tappa 4 completa (`FR-001`–`FR-013`, `SC-001`–`SC-006`); esclusioni: 3D,
collegamenti/archi espliciti (`links`), grafici statistici automatici, raccolta completa esempi e
*Cosmicomiche* (Tappa 5), plugin VS Code (Tappa 6), nuovo sito (Tappa 7)

---

## Controllo Costituzionale (Verifica Costituzionale)

*Verifica pre-ricerca e ri-verifica post-design rispetto a
[constitution.md](../../.specify/memory/constitution.md) v1.0.0.*

| Principio | Verifica Pre-Ricerca | Verifica Post-Design (Fase 1) | Evidenza nel Design |
|---|---|---|---|
| **I. Italiano Integrale e Diagnostica Didattica** | SUPERATO | SUPERATO | Intera API `Agenti`/`Agente`/`Cella`, forme, controlli pannello (`Avvia`/`Pausa`, `Passo singolo`, `Salva immagine`, `Chiudi mondo`), avviso CLI e codici `AGE001`–`AGE010` 100% in italiano ([contracts/agenti-api.md](contracts/agenti-api.md)) |
| **II. Sottoinsieme Procedurale e Funzionale di TypeScript** | SUPERATO | SUPERATO | Agenti e celle modellati come oggetti semplici con funzioni native; zero classi, ereditarietà, `this` o `new` |
| **III. Unico Nucleo dell'Interprete** | SUPERATO | SUPERATO | Simulazione, diffusione, vicinati, PRNG Mulberry32, tipi e validazioni vivono esclusivamente in `@calvino/nucleo` (`dependencies: {}`) condiviso tra web, CLI e test |
| **IV. Didattica Prima delle Prestazioni** | SUPERATO | SUPERATO | Ordine casuale in `chiedi`, diffusione sincrona a doppio buffer, `semeCasuale`, `Passo singolo`, limite `2000` agenti e arresto immediato su errore in `adOgniPasso` |
| **V. Verifica Basata su Esempi e Messaggi di Errore** | SUPERATO | SUPERATO | Suite automatica in `packages/nucleo/test/esempi/agenti/` con 3 simulazioni `.calvino` deterministiche e 12 casi di errore `.errore.json` |
| **VI. Rispetto del Diritto d'Autore (NON NEGOZIABILE)** | SUPERATO | SUPERATO | Zero brani, citazioni, parafrasi o immagini di Italo Calvino |
| **VII. Sostituzione Groovy e Continuità del Sito** | SUPERATO | SUPERATO | Codice confinato in `packages/`; sito legacy e `calvino.zip` intatti e verificati da `integrita.test.ts` |
| **VIII. Artefatti Spec Kit in Italiano** | SUPERATO | SUPERATO | `spec.md`, `requirements.md`, `research.md`, `data-model.md`, `contracts/agenti-api.md`, `quickstart.md` e `plan.md` interamente in italiano |

**Esito Gate**: TUTTI I CONTROLLI SUPERATI (nessuna violazione; nessuna deroga richiesta).

---

## Struttura del Progetto

### Documentazione (questa specifica)

```text
specs/004-libreria-agenti/
├── spec.md                           # Specifica della Tappa 4 (/speckit-specify)
├── plan.md                           # Questo piano (/speckit-plan)
├── research.md                       # Decisioni architetturali (Fase 0)
├── data-model.md                     # Mondo, celle, agenti, tracce, snapshot e transizioni (Fase 1)
├── quickstart.md                     # Guida rapida di validazione end-to-end (Fase 1)
├── checklists/
│   └── requirements.md               # Checklist di qualità della specifica
├── contracts/
│   └── agenti-api.md                 # Firme Agenti/Agente/Cella, AGE001–AGE010, DriverAgenti, pannello (Fase 1)
└── tasks.md                          # Output futuro di /speckit-tasks
```

### Codice Sorgente (estensioni nei pacchetti del monorepo)

```text
.                                     # File del sito legacy (index.html, css/, js/, calvino.zip, ...) INTATTI
└── packages/
    ├── nucleo/                       # @calvino/nucleo — ZERO dipendenze runtime (browser-safe)
    │   ├── src/
    │   │   ├── index.ts              # Esporta tipi agenti e creaDriverAgentiRegistratore
    │   │   ├── diagnostica/
    │   │   │   └── tipi.ts           # OpzioniEsecuzione (+ driverAgenti, suErroreAgenti)
    │   │   ├── agenti/               # NUOVA cartella pura (zero DOM / zero p5 / zero Node)
    │   │   │   ├── tipiAgenti.ts     # FormaAgente, DatiCella, DatiAgente, TracciaPenna, StatoMondoAgenti, DriverAgenti, IstantaneaMondoAgenti
    │   │   │   ├── casuale.ts        # Generatore pseudo-casuale deterministico Mulberry32 + Fisher-Yates
    │   │   │   ├── registratore.ts   # creaDriverAgentiRegistratore() per test e CLI
    │   │   │   ├── mondo.ts          # Topologia toroidale/chiusa, movimento/penna, diffusione doppio buffer, evaporazione, vicinati, snapshot
    │   │   │   ├── tipiControllore.ts # Registrazione firme tipizzate di Agenti, Agente e Cella in AmbienteTipi
    │   │   │   └── libreriaAgenti.ts # Implementazione di Agenti.*, metodi di Agente e Cella, diagnostiche AGE001–AGE010
    │   │   ├── tipi/
    │   │   │   └── controllore.ts    # Collega registraTipiAgenti(amb) in creaAmbienteTipiBase()
    │   │   ├── esecutore/
    │   │   │   ├── libreriaStandard.ts # Collega creaOggettoAgenti(statoAgenti) in creaAmbienteValoriBase()
    │   │   │   └── interprete.ts     # Propaga statoAgenti in eseguiAST
    │   │   └── sessione/
    │   │       └── sessione.ts       # Aggiunge statoAgenti, eseguiPassoAgenti, ferma/riprendi/chiudiMondo + coordinamento con Grafica
    │   └── test/
    │       ├── unit/
    │       │   └── agenti.test.ts    # Test unitari completi su mondo, celle, diffusione, agenti, chiedi, determinismo ed errori
    │       └── esempi/
    │           ├── agenti.test.ts    # Runner Vitest per simulazioni .calvino valide e casi di errore .errore.json
    │           └── agenti/
    │               ├── validi/       # 01_passeggiata_casuale, 02_diffusione_feromoni, 03_predatore_preda
    │               └── errori/       # 12 casi di errore AGE001–AGE010, tipo, errore e ciclo infinito in adOgniPasso
    ├── cli/                          # @calvino/cli
    │   ├── src/
    │   │   ├── cli.ts                # Collega creaDriverAgentiRegistratore + avviso italiano se haCreatoMondo()
    │   │   └── console.ts            # Collega creaDriverAgentiRegistratore + avviso italiano in console CLI
    │   └── test/
    │       └── cli.test.ts           # Esteso con simulazione deterministica da CLI + verifica diagnostiche
    └── web/                          # @calvino/web — nessuna nuova dipendenza (riusa p5 lazy)
        ├── src/
        │   ├── tipi.ts               # Aggiunge StatoPannelloMondo e metodi agenti su ControlloreConsoleWeb
        │   ├── controllore.ts        # Collega DriverAgenti, suErroreAgenti, passo singolo, pausa/avvia, pulizia /azzera /esegui /esci
        │   ├── vistaDom.ts           # Integra pannelloMondo nel layout responsivo
        │   ├── montaConsole.ts       # Collega driverAgentiP5 (o driver iniettato nei test) al controllore e pannelloMondo
        │   ├── stili/
        │   │   └── tema.css          # Stili pannello mondo (coerenti con pannello tela della Tappa 3)
        │   └── agenti/               # NUOVA cartella browser-only basata su p5.js lazy
        │       ├── driverAgentiP5.ts # Implementazione DriverAgenti su p5.js (celle, tracce, 4 forme orientate, export PNG)
        │       └── pannelloMondo.ts  # Componente DOM pannello simulazione (Mondo L×A · Passo P · Agenti N, Avvia/Pausa, Passo singolo, Salva immagine, Chiudi mondo)
        └── test/
            └── agentiWeb.test.ts     # Test DOM (happy-dom) pannello mondo, controlli, errori passo, /salva→/carica→/esegui, convivenza con Grafica
```

**Decisione sulla Struttura**: Replicare per `agenti/` lo stesso pattern collaudato di `grafica/`
(nucleo puro con `DriverAgenti` astratto + adattatore lazy `p5.js` in `@calvino/web` + registratore
headless in `@calvino/cli` e test) garantisce massima simmetria, zero nuove dipendenze esterne,
determinismo scientifico riproducibile e piena prontezza per la raccolta di esempi e
*Cosmicomiche* della Tappa 5.

---

## Tracciamento della Complessità

Nessuna violazione costituzionale presente: nessuna deroga richiesta.
