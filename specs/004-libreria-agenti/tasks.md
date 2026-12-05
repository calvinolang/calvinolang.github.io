---

description: "Elenco attività per l'implementazione della Tappa 4: Libreria ad Agenti in Italiano (stile NetLogo)"
---

# Elenco Attività: Libreria per Simulazioni ad Agenti in Italiano (stile NetLogo) — Tappa 4

**Input**: Documenti di design da `specs/004-libreria-agenti/`
**Prerequisiti**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/agenti-api.md](contracts/agenti-api.md), [quickstart.md](quickstart.md)
**Test**: Inclusi in modo obbligatorio per il Principio V della [Costituzione](../../.specify/memory/constitution.md) e `FR-012` (test unitari del nucleo, suite automatica su 3 simulazioni `.calvino` deterministiche e 12 casi di errore `.errore.json`, test CLI e test DOM `happy-dom` per la console web).

**Organizzazione**: Le attività sono raggruppate per Storia Utente (`US1`–`US5`) in ordine di priorità per consentire implementazione e verifica incrementali e indipendenti.

## Formato: `[ID] [P?] [US#?] Descrizione con percorso file`

- **[P]**: Eseguibile in parallelo (file diversi, nessuna dipendenza da attività incomplete)
- **[US#]**: Storia Utente di appartenenza (`US1`, `US2`, `US3`, `US4`, `US5`)
- I percorsi dei file fanno riferimento alla struttura monorepo definita in [plan.md](plan.md)

## Convenzioni di Percorso

- Motore puro ad agenti (zero dipendenze, browser-safe): `packages/nucleo/src/agenti/`
- Resa `p5.js` lazy e pannello simulazione: `packages/web/src/agenti/`
- Supporto deterministico e avviso italiano CLI: `packages/cli/src/`
- **VINCOLI NON NEGOZIABILI**:
  - Nessuna nuova dipendenza runtime in `packages/nucleo/package.json` (`dependencies: {}`)
  - Nessun file del sito legacy (`index.html`, `Webviewer-1.html`, `calvino.zip`, `calvino.pdf`, `Calvino.groovy`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`) DEVE essere modificato o rimosso (Principio VII).

---

## Fase 1: Configurazione Iniziale

**Scopo**: Verificare la salute del monorepo prima di aggiungere i nuovi moduli `agenti/` (nessuna nuova dipendenza esterna da installare).

- [X] T001 Verificare che la baseline di `packages/nucleo/`, `packages/cli/` e `packages/web/` compili e superi `npm run typecheck` senza introdurre nuove dipendenze in `package.json`

**Checkpoint**: Baseline verificata e pronta per le fondamenta pure in `@calvino/nucleo`.

---

## Fase 2: Fondamenta (Infrastruttura Pura ad Agenti in `@calvino/nucleo`)

**Scopo**: Definire il modello dati del mondo ad agenti, il generatore pseudo-casuale deterministico Mulberry32, il driver registratore headless, l'estensione di `OpzioniEsecuzione` e le firme statiche di `Agenti`, `Agente` e `Cella` nel controllore dei tipi.

**⚠️ CRITICO**: Nessuna Storia Utente può iniziare prima del completamento di questa fase.

- [X] T002 [P] Definire i tipi e le costanti di sicurezza del mondo ad agenti (`FormaAgente`, `OpzioniMondoAgenti`, `DatiCella`, `DatiAgente`, `TracciaPenna`, `StatoMondoAgenti`, `IstantaneaMondoAgenti`, `DriverAgenti`, `DriverAgentiRegistratore`) in `packages/nucleo/src/agenti/tipiAgenti.ts` rispettando [contracts/agenti-api.md](contracts/agenti-api.md) e [data-model.md](data-model.md) (`FormaAgente`, `OpzioniMondoAgenti.toroidale`, `OpzioniMondoAgenti.dimensioneCella`, `OpzioniMondoAgenti.sfondo`, `DatiCella.x`, `DatiCella.y`, `DatiCella.colore`, `DatiCella.proprieta`, `DatiAgente.id`, `DatiAgente.specie`, `DatiAgente.x`, `DatiAgente.y`, `DatiAgente.direzione`, `DatiAgente.colore`, `DatiAgente.dimensione`, `DatiAgente.forma`, `DatiAgente.pennaGiu`, `DatiAgente.vivo`, `DatiAgente.proprieta`, `TracciaPenna.x1`, `TracciaPenna.y1`, `TracciaPenna.x2`, `TracciaPenna.y2`, `TracciaPenna.colore`, `StatoMondoAgenti.mondoCreato`, `StatoMondoAgenti.larghezza`, `StatoMondoAgenti.altezza`, `StatoMondoAgenti.dimensioneCella`, `StatoMondoAgenti.toroidale`, `StatoMondoAgenti.sfondo`, `StatoMondoAgenti.passo`, `StatoMondoAgenti.passiAlSecondo`, `StatoMondoAgenti.simulazioneAttiva`, `StatoMondoAgenti.fnPasso`, `StatoMondoAgenti.celle`, `StatoMondoAgenti.agenti`, `StatoMondoAgenti.prossimoId`, `StatoMondoAgenti.tracce`, `StatoMondoAgenti.generatore`, `StatoMondoAgenti.driver`, `IstantaneaMondoAgenti.mondoCreato`, `IstantaneaMondoAgenti.passo`, `IstantaneaMondoAgenti.numeroAgenti`, `IstantaneaMondoAgenti.haPassoAutomatico`, `IstantaneaMondoAgenti.simulazioneAttiva`)
- [X] T003 [P] Implementare il generatore pseudo-casuale deterministico `Mulberry32` (`creaGeneratoreCasuale`: `prossimo`, `tra`, `intero`, `mescola` Fisher-Yates, `impostaSeme`) in `packages/nucleo/src/agenti/casuale.ts`
- [X] T004 [P] Implementare `creaDriverAgentiRegistratore()` (headless per test automatici e CLI) in `packages/nucleo/src/agenti/registratore.ts` secondo [contracts/agenti-api.md](contracts/agenti-api.md)
- [X] T005 [P] Estendere `OpzioniEsecuzione` con `driverAgenti` e `suErroreAgenti` in `packages/nucleo/src/diagnostica/tipi.ts` secondo [contracts/agenti-api.md](contracts/agenti-api.md)
- [X] T006 Implementare `registraTipiAgenti(amb)` con le firme tipizzate complete di `Agenti`, `Agente` e `Cella` in `packages/nucleo/src/agenti/tipiControllore.ts` e invocarla in `creaAmbienteTipiBase()` in `packages/nucleo/src/tipi/controllore.ts` secondo [contracts/agenti-api.md](contracts/agenti-api.md) (dipende da T002)

**Checkpoint**: Fondamenta complete — tipi, PRNG deterministico, registratore headless e controllo statico di `Agenti.*` pronti nel nucleo.

---

## Fase 3: Storia Utente 1 - Creare un mondo a celle e muovere agenti autonomi in italiano (Priorità: P1) 🎯 MVP

**Obiettivo**: Permettere di creare un mondo `Agenti.creaMondo`, popolare agenti con `Agenti.crea`, muoverli con penna e proprietà tramite `Agenti.chiedi`, e visualizzarli in tempo reale nella console web.

**Verifica Indipendente**: Eseguire i test unitari di `packages/nucleo/test/unit/agenti.test.ts` (US1), l'esempio `01_passeggiata_casuale.calvino` in `packages/nucleo/test/esempi/agenti.test.ts` e i test DOM di `packages/web/test/agentiWeb.test.ts` (US1).

### Implementazione per Storia Utente 1

- [X] T007 [US1] Implementare in `packages/nucleo/src/agenti/mondo.ts` la gestione base del mondo (creazione griglia, topologia toroidale/bordi chiusi, movimento con registrazione `TracciaPenna` priva di linee spurie su wrap toroidale, creazione agenti, pulisciTracce/azzeraMondo e `creaIstantaneaMondo`) rispettando [data-model.md](data-model.md) (`StatoMondoAgenti.larghezza`, `StatoMondoAgenti.altezza`, `StatoMondoAgenti.toroidale`, `StatoMondoAgenti.tracce`, `DatiAgente.x`, `DatiAgente.y`, `DatiAgente.direzione`, `DatiAgente.pennaGiu`) (dipende da T002, T003)
- [X] T008 [US1] Implementare in `packages/nucleo/src/agenti/libreriaAgenti.ts` le operazioni base di `Agenti` (`creaMondo`, `larghezzaMondo`, `altezzaMondo`, `passo`, `pulisciTracce`, `azzeraMondo`, `crea`, `tutti`, `specie`, `conta`, `chiedi`, `celle`, `cella`, `semeCasuale`, `casualeTra`, `interoCasuale`, `scegliCasuale`) e gli oggetti `Agente` (lettura stato, movimento, colore con riutilizzo di `risolviColore`, forma, dimensione, penna, `.leggi`/`.imposta`) e `Cella` (`.x`, `.y`, `.colore`, `.impostaColore`, `.leggi`, `.imposta`) secondo [contracts/agenti-api.md](contracts/agenti-api.md) (dipende da T007)
- [X] T009 [US1] Collegare `Agenti` in `creaAmbienteValoriBase` in `packages/nucleo/src/esecutore/libreriaStandard.ts`, propagare `statoAgenti` in `packages/nucleo/src/esecutore/interprete.ts` e `packages/nucleo/src/sessione/sessione.ts`, ed esportare tipi e `creaDriverAgentiRegistratore` in `packages/nucleo/src/index.ts` (dipende da T004, T005, T006, T008)
- [X] T010 [P] [US1] Implementare il driver `p5.js` lazy per la simulazione ad agenti (`creaDriverAgentiP5`: istanza isolata caricata via `import("p5")`, disegno griglia celle, tracce penna e agenti orientati nelle 4 forme `"freccia"`/`"cerchio"`/`"quadrato"`/`"triangolo"`, esportazione PNG `simulazione.png` e `distruggi()`) in `packages/web/src/agenti/driverAgentiP5.ts` secondo [contracts/agenti-api.md](contracts/agenti-api.md) (dipende da T002)
- [X] T011 [P] [US1] Implementare il pannello DOM della simulazione (`creaPannelloMondo`: nascosto finché `StatoPannelloMondo.visibile === false`, barra `Mondo <L> × <A> · Passo <P> · Agenti: <N>`, pulsanti `Salva immagine` e `Chiudi mondo`, area canvas) in `packages/web/src/agenti/pannelloMondo.ts` e i relativi stili coerenti in `packages/web/src/stili/tema.css` rispettando [data-model.md](data-model.md) (`StatoPannelloMondo.visibile`, `StatoPannelloMondo.larghezza`, `StatoPannelloMondo.altezza`, `StatoPannelloMondo.passo`, `StatoPannelloMondo.numeroAgenti`) (dipende da T002)
- [X] T012 [US1] Estendere `StatoConsoleWeb`, `ControlloreConsoleWeb` e `OpzioniMontaggio` con `StatoPannelloMondo` e `driverAgenti` in `packages/web/src/tipi.ts` e integrare `pannelloMondo` e `driverAgentiP5` in `packages/web/src/controllore.ts`, `packages/web/src/vistaDom.ts`, `packages/web/src/montaConsole.ts` e `packages/web/src/index.ts` (dipende da T009, T010, T011)

### Test per Storia Utente 1

- [X] T013 [P] [US1] Scrivere i test unitari di mondo, topologia toroidale/bordi chiusi, creazione agenti/specie, movimento, penna senza linee spurie su wrap, proprietà e `Agenti.chiedi` in `packages/nucleo/test/unit/agenti.test.ts` (dipende da T009)
- [X] T014 [P] [US1] Creare l'esempio deterministico `01_passeggiata_casuale.calvino` + `.atteso.txt` in `packages/nucleo/test/esempi/agenti/validi/` e il runner Vitest in `packages/nucleo/test/esempi/agenti.test.ts` (dipende da T009)
- [X] T015 [P] [US1] Scrivere i test DOM (`// @vitest-environment happy-dom`) per pannello mondo nascosto di default, comparsa automatica su `Agenti.creaMondo`, intestazione `Mondo L × A · Passo P · Agenti: N` e pulsanti `Salva immagine` / `Chiudi mondo` in `packages/web/test/agentiWeb.test.ts` (dipende da T012)

**Checkpoint MVP**: Storia Utente 1 completa e verificabile in modo indipendente — mondo a celle e agenti mobili funzionano nel nucleo e nella console web.

---

## Fase 4: Storia Utente 2 - Interazione con le celle, diffusione, vicinato e riproduzione/eliminazione (Priorità: P1)

**Obiettivo**: Completare le dinamiche ambientali (`diffondi` a doppio buffer conservativo, `evapora`), la percezione (`cellaSotto`, `cellaDavanti`, `vicini`, `distanzaDa`, `orientaVerso`, `c.vicini`, `c.agentiQui`) e il ciclo vitale (`riproduci`, `elimina`, salto degli agenti eliminati durante `chiedi`).

**Verifica Indipendente**: Eseguire i test unitari e le simulazioni `.calvino` `02_diffusione_feromoni.calvino` e `03_predatore_preda.calvino` in `packages/nucleo/test/esempi/agenti.test.ts`.

### Implementazione per Storia Utente 2

- [X] T016 [US2] Implementare in `packages/nucleo/src/agenti/mondo.ts` la diffusione conservativa a doppio buffer (`diffondiProprieta`), l'evaporazione (`evaporaProprieta`), la distanza e l'orientamento toroidali/euclidei (`distanzaMondo`, `angoloVerso`), i vicinati di celle (`viciniCella` 8/4) e di agenti (`viciniAgente` con filtro specie), la riproduzione con controllo limite `2000` agenti vivi e l'eliminazione pulita (dipende da T007)
- [X] T017 [US2] Collegare in `packages/nucleo/src/agenti/libreriaAgenti.ts` le operazioni `Agenti.diffondi`, `Agenti.evapora`, `a.cellaSotto`, `a.cellaDavanti`, `a.vicini`, `a.distanzaDa`, `a.orientaVerso`, `a.riproduci`, `a.elimina`, `c.vicini` e `c.agentiQui`, garantendo che `Agenti.chiedi` salti gli agenti eliminati durante il turno (dipende da T008, T016)

### Test per Storia Utente 2

- [X] T018 [P] [US2] Estendere `packages/nucleo/test/unit/agenti.test.ts` con test su conservazione della diffusione (toroidale e bordi chiusi), evaporazione, vicinati 4/8 e per raggio/specie, `orientaVerso`, `riproduci`, `elimina` durante `chiedi` e `c.agentiQui` (dipende da T017)
- [X] T019 [P] [US2] Creare gli esempi deterministici `02_diffusione_feromoni.calvino` + `.atteso.txt` e `03_predatore_preda.calvino` + `.atteso.txt` in `packages/nucleo/test/esempi/agenti/validi/` verificati automaticamente da `packages/nucleo/test/esempi/agenti.test.ts` (dipende da T017)

**Checkpoint**: Storie Utente 1 e 2 complete — simulazioni ecologiche e di diffusione funzionano integralmente nel nucleo.

---

## Fase 5: Storia Utente 3 - Eseguire simulazioni a passi in tempo reale nella console web e in modo deterministico da CLI e test (Priorità: P1)

**Obiettivo**: Supportare `Agenti.adOgniPasso`, `eseguiPasso`, `eseguiPassi`, `passiAlSecondo`, `ferma`, `riprendi`, controlli `Avvia`/`Pausa` e `Passo singolo` nel pannello web, ed esecuzione deterministica da CLI con avviso italiano.

**Verifica Indipendente**: Verificare determinismo bit-a-bit con `Agenti.semeCasuale` + `Agenti.eseguiPassi` in nucleo, CLI (`packages/cli/test/cli.test.ts`) e console web (`packages/web/test/agentiWeb.test.ts`), più i pulsanti `Avvia`/`Pausa` e `Passo singolo`.

### Implementazione per Storia Utente 3

- [X] T020 [US3] Completare `adOgniPasso`, `eseguiPasso`, `eseguiPassi`, `passiAlSecondo`, `ferma`, `riprendi` in `packages/nucleo/src/agenti/libreriaAgenti.ts` e i metodi `eseguiPassoAgenti`, `statoAgenti`, `fermaSimulazioneAgenti`, `riprendiSimulazioneAgenti`, `chiudiMondoAgenti` (con arresto automatico su errore/ciclo infinito e coordinamento con `Grafica`) in `packages/nucleo/src/sessione/sessione.ts` secondo [contracts/agenti-api.md](contracts/agenti-api.md) (dipende da T009, T017)
- [X] T021 [US3] Completare il ciclo a passi in `packages/web/src/agenti/driverAgentiP5.ts` e aggiungere i controlli `Avvia` / `Pausa` e `Passo singolo` in `packages/web/src/agenti/pannelloMondo.ts`, `packages/web/src/controllore.ts`, `packages/web/src/vistaDom.ts` e `packages/web/src/montaConsole.ts` rispettando [data-model.md](data-model.md) (`StatoPannelloMondo.haPassoAutomatico`, `StatoPannelloMondo.inPausa`) (dipende da T012, T020)
- [X] T022 [US3] Integrare `creaDriverAgentiRegistratore()` in `packages/cli/src/cli.ts` e `packages/cli/src/console.ts`, emettendo l'avviso chiaro in italiano (`Nota: questo programma usa la libreria Agenti. Apri la console web di Calvino per visualizzare la simulazione.`) quando viene creato un mondo (dipende da T020)

### Test per Storia Utente 3

- [X] T023 [P] [US3] Estendere `packages/nucleo/test/unit/agenti.test.ts` e `packages/cli/test/cli.test.ts` verificando la riproducibilità identica con `Agenti.semeCasuale` + `Agenti.eseguiPassi` tra nucleo e CLI, più l'avviso italiano e le diagnostiche CLI (dipende da T022)
- [X] T024 [P] [US3] Estendere `packages/web/test/agentiWeb.test.ts` con test DOM per `Agenti.adOgniPasso`, `Pausa` / `Avvia` e `Passo singolo` (verificando l'incremento esatto del contatore `Passo` e degli agenti nell'intestazione) (dipende da T021)

**Checkpoint**: Storie Utente 1, 2 e 3 complete — simulazioni live nella console web e deterministiche in CLI/test.

---

## Fase 6: Storia Utente 4 - Ricevere errori didattici in italiano e protezioni di sicurezza (Priorità: P1)

**Obiettivo**: Garantire tutti i codici diagnostici didattici `AGE001`–`AGE010` (più errori colore `GRA003`/`GRA004` e di tipo) e l'arresto immediato con un solo pannello errore in caso di errore o ciclo infinito dentro `Agenti.adOgniPasso`.

**Verifica Indipendente**: Eseguire i 12 casi di errore `.errore.json` in `packages/nucleo/test/esempi/agenti.test.ts` e i test DOM su errore/ciclo infinito in `packages/web/test/agentiWeb.test.ts`.

### Implementazione per Storia Utente 4

- [X] T025 [US4] Verificare e rifinire tutte le diagnostiche `AGE001`–`AGE010` in `packages/nucleo/src/agenti/libreriaAgenti.ts` (uso prima di `creaMondo`, dimensioni/dimensioneCella non valide, limite `2000` agenti, agente eliminato, cella fuori bordi, forma sconosciuta con suggerimento `'freccia'` per `'frecia'`, `scegliCasuale([])`, tassi/fps/`eseguiPassi` fuori intervallo, parametri numerici, bersaglio non valido) secondo [contracts/agenti-api.md](contracts/agenti-api.md) (dipende da T020)
- [X] T026 [US4] Verificare in `packages/web/src/controllore.ts` e `packages/web/src/agenti/driverAgentiP5.ts` che un errore o ciclo infinito in `Agenti.adOgniPasso` arresti immediatamente il ciclo e mostri esattamente un singolo pannello di errore in italiano nella console (dipende da T021)

### Test per Storia Utente 4

- [X] T027 [P] [US4] Creare i 12 casi di errore `.calvino` + `.errore.json` in `packages/nucleo/test/esempi/agenti/errori/` (coprendo `AGE001`–`AGE010`, errore di tipo su `Agenti.*` e ciclo infinito in `Agenti.adOgniPasso`) ed estendere `packages/nucleo/test/esempi/agenti.test.ts` verificando riga, colonna, spiegazione, suggerimento e assenza di gergo inglese (dipende da T025)
- [X] T028 [P] [US4] Estendere `packages/web/test/agentiWeb.test.ts` con test DOM su errore a tempo di esecuzione e ciclo infinito in `Agenti.adOgniPasso`, verificando arresto immediato del ciclo, singolo pannello diagnostico in italiano e sessione ancora utilizzabile (dipende da T026)

**Checkpoint**: Diagnostica ad agenti 100% italiana e protezione totale da errori/cicli infiniti.

---

## Fase 7: Storia Utente 5 - Convivenza pulita con Tappe 1–3 e integrità del sito legacy (Priorità: P2)

**Obiettivo**: Garantire zero regressioni sulle Tappe 1–3, convivenza ordinata tra `Agenti` e `Grafica`, piena interoperabilità di `/salva`, `/azzera`, `/carica`, `/esegui` ed `/esci` con programmi ad agenti e integrità assoluta del sito legacy.

**Verifica Indipendente**: Eseguire `packages/web/test/agentiWeb.test.ts` (US5), `packages/web/test/integrita.test.ts`, `packages/nucleo/test/unit/portabilitaBrowser.test.ts` e `git status` sul sito legacy.

### Implementazione e Verifica per Storia Utente 5

- [X] T029 [P] [US5] Estendere `packages/web/test/agentiWeb.test.ts` verificando il ciclo `/salva` → `/azzera` (chiude mondo) → `/carica` → `/esegui` (ricrea mondo), chiusura su `/esci`, e convivenza pulita quando una sessione passa da `Grafica.creaTela` a `Agenti.creaMondo` e viceversa (dipende da T021)
- [X] T030 [US5] Verificare con `git status -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip` l'assenza di modifiche ai file del sito legacy e confermare `dependencies: {}` in `packages/nucleo/package.json`

**Checkpoint**: Tutte le 5 Storie Utente (`US1`–`US5`) complete e verificate senza regressioni sulle Tappe 1–3.

---

## Fase 8: Rifinitura e Controlli Trasversali

**Scopo**: Audit finale di italianità e diritto d'autore e validazione completa di [quickstart.md](quickstart.md).

- [X] T031 [P] Eseguire l'audit di italianità integrale (Principio I: zero termini inglesi di NetLogo o tecnici esposti in API, controlli pannello ed errori) e l'audit di conformità al diritto d'autore (Principio VI) su tutti i file aggiunti o modificati
- [X] T032 Eseguire la validazione completa di [quickstart.md](quickstart.md) (`npm run build`, `npm run typecheck`, `npm test`, esecuzione CLI deterministica di `03_predatore_preda.calvino` e verifica di tutti i criteri `SC-001`–`SC-006`)

---

## Dipendenze e Ordine di Esecuzione

### Grafo Sintetico

```text
Fase 1 (Baseline) ──▶ Fase 2 (Fondamenta nucleo)
                            │
                            ▼
                      Fase 3 (US1: Mondo e agenti MVP)
                            │
                            ▼
                      Fase 4 (US2: Celle, diffusione, vicinato, riproduzione)
                            │
                            ▼
                      Fase 5 (US3: Ciclo live web + determinismo CLI)
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
        Fase 6 (US4: Diagnostiche)   Fase 7 (US5: Convivenza & Legacy)
              └─────────────┬─────────────┘
                            ▼
                      Fase 8 (Rifinitura)
```

---

## Esempi di Esecuzione in Parallelo

### Fase 2 (Fondamenta — 4 moduli puri in parallelo)
```text
T002 [P] Tipi agenti in packages/nucleo/src/agenti/tipiAgenti.ts
T003 [P] Generatore Mulberry32 in packages/nucleo/src/agenti/casuale.ts
T004 [P] Driver registratore headless in packages/nucleo/src/agenti/registratore.ts
T005 [P] Estensione OpzioniEsecuzione in packages/nucleo/src/diagnostica/tipi.ts
```

### Fase 3 (US1 — Layer web e test in parallelo)
```text
T010 [P] [US1] Driver p5.js lazy agenti in packages/web/src/agenti/driverAgentiP5.ts
T011 [P] [US1] Pannello mondo DOM e stili in packages/web/src/agenti/pannelloMondo.ts e tema.css
```

---

## Strategia di Implementazione

1. Completare **Fase 1** e **Fase 2** per avere il modello dati, il PRNG e il controllo tipi pronti.
2. Completare **Fase 3 (`US1` — MVP)** per avere subito mondi, agenti mobili e visualizzazione live nella console web.
3. Aggiungere incrementalmente **Fase 4 (`US2`)**, **Fase 5 (`US3`)**, **Fase 6 (`US4`)** e **Fase 7 (`US5`)**.
4. Concludere con **Fase 8** eseguendo `npm run build && npm run typecheck && npm test` e verificando la CLI e l'integrità del sito legacy.
