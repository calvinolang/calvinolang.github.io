---

description: "Elenco attività per l'implementazione della Tappa 5: Raccolta di Esempi Didattici e Cosmicomiche"
---

# Elenco Attività: Raccolta di Esempi Didattici e Cosmicomiche — Tappa 5

**Input**: Documenti di design da `specs/005-raccolta-esempi/`
**Prerequisiti**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/catalogo-esempi.md](contracts/catalogo-esempi.md), [quickstart.md](quickstart.md)
**Test**: Obbligatori per il Principio V della [Costituzione](../../.specify/memory/constitution.md) e `FR-011` (esecuzione automatica di tutti i 18 file `.calvino` con output `.atteso.txt`, verifica parità disco/catalogo, audit Principi I e VI, test CLI e test DOM `happy-dom` console web).

**Organizzazione**: Le attività sono raggruppate per Storia Utente (`US1`–`US5`) per consentire sviluppo e verifica incrementali e indipendenti.

## Formato: `[ID] [P?] [US#?] Descrizione con percorso file`

- **[P]**: Eseguibile in parallelo (file diversi, nessuna dipendenza da attività incomplete)
- **[US#]**: Storia Utente di appartenenza (`US1`, `US2`, `US3`, `US4`, `US5`)
- I percorsi fanno riferimento alla struttura definita in [plan.md](plan.md)

## Convenzioni di Percorso

- Raccolta sorgenti e metadati: `esempi/<categoria>/<id>.calvino`, `esempi/<categoria>/<id>.atteso.txt`, `esempi/catalogo.json`
- Script di sincronizzazione deterministica: `scripts/genera-catalogo-esempi.mjs`
- Catalogo puro browser-safe: `packages/nucleo/src/esempi/`
- Comandi CLI: `packages/cli/src/`
- Comandi e UI console web: `packages/web/src/`
- **VINCOLI NON NEGOZIABILI**:
  - Nessuna nuova dipendenza runtime in `packages/nucleo/package.json` (`dependencies: {}`)
  - Rispetto assoluto del Principio VI (zero citazioni/parafrasi/immagini delle opere di Italo Calvino)
  - Nessuna modifica o rimozione ai file del sito legacy (`index.html`, `Webviewer-1.html`, `calvino.zip`, `calvino.pdf`, `Calvino.groovy`, `css/`, `js/`, `less/`, `img/`, `fonts/`, `font-awesome/`, `mail/`) (Principio VII).

---

## Fase 1: Configurazione Iniziale

**Scopo**: Verificare la baseline del monorepo e predisporre la struttura delle cartelle per i 18 esempi.

- [X] T001 Verificare che la baseline di `packages/nucleo/`, `packages/cli/` e `packages/web/` compili e superi `npm run typecheck` senza aggiungere nuove dipendenze in `package.json`
- [X] T002 Creare la struttura delle cartelle `esempi/matematica/`, `esempi/informatica/`, `esempi/fisica/`, `esempi/biologia/`, `esempi/cosmicomiche/` e `scripts/` secondo [plan.md](plan.md)

**Checkpoint**: Struttura cartelle pronta per le fondamenta del catalogo.

---

## Fase 2: Fondamenta (Infrastruttura Catalogo in `@calvino/nucleo` e Generatore)

**Scopo**: Definire tipi del catalogo, script deterministico di generazione `datiCatalogo.ts` da `esempi/`, helper di ricerca/suggerimento/formattazione ed esportazioni pubbliche di `@calvino/nucleo`.

**⚠️ CRITICO**: Nessuna Storia Utente può completarsi prima della disponibilità del catalogo esportato da `@calvino/nucleo`.

- [X] T003 [P] Definire i tipi `IdCategoriaEsempio`, `LivelloEsempio`, `ModalitaEsempio`, `CategoriaEsempio`, `RiferimentoCosmicomiche` ed `EsempioDidattico` in `packages/nucleo/src/esempi/tipiCatalogo.ts` rispettando [data-model.md](data-model.md) (`CategoriaEsempio.id`, `CategoriaEsempio.etichetta`, `CategoriaEsempio.descrizione`, `RiferimentoCosmicomiche.racconto`, `RiferimentoCosmicomiche.libro`, `RiferimentoCosmicomiche.ideaScientifica`, `EsempioDidattico.id`, `EsempioDidattico.titolo`, `EsempioDidattico.categoria`, `EsempioDidattico.livello`, `EsempioDidattico.modalita`, `EsempioDidattico.descrizione`, `EsempioDidattico.percorsoFile`, `EsempioDidattico.sorgente`, `EsempioDidattico.riferimento`)
- [X] T004 [P] Implementare lo script deterministico `scripts/genera-catalogo-esempi.mjs` che legge `esempi/catalogo.json` e tutti i file `esempi/<categoria>/<id>.calvino`, valida i vincoli di [data-model.md](data-model.md) (`EsempioDidattico.id`, `EsempioDidattico.categoria`, `EsempioDidattico.riferimento`) e genera `packages/nucleo/src/esempi/datiCatalogo.ts` (puro TypeScript browser-safe, zero `node:fs`)
- [X] T005 Implementare in `packages/nucleo/src/esempi/catalogo.ts` tutte le funzioni di contratto (`CATEGORIE_ESEMPI`, `CATALOGO_ESEMPI`, `normalizzaChiaveCatalogo`, `trovaCategoriaEsempi`, `elencaEsempi`, `trovaEsempio`, `suggerisciEsempio`, `suggerisciCategoriaEsempi`, `formattaCatalogoEsempiTesto`, `formattaSchedaEsempioTesto`) secondo [contracts/catalogo-esempi.md](contracts/catalogo-esempi.md) (dipende da T003, T004)
- [X] T006 Esportare tipi, costanti e funzioni del catalogo da `packages/nucleo/src/index.ts` verificando che `packages/nucleo/package.json` mantenga `dependencies: {}` (dipende da T005)

**Checkpoint**: Infrastruttura del catalogo pronta in `@calvino/nucleo` e consumabile da CLI, console web e test.

---

## Fase 3: Storia Utente 1 - Esempi di matematica, informatica, fisica e biologia (Priorità: P1) 🎯 MVP

**Obiettivo**: Scrivere e verificare i 13 esempi didattici nelle quattro discipline scientifiche (4 Matematica, 3 Informatica, 3 Fisica, 3 Biologia), completi di commenti chiari in italiano, comportamento deterministico e file `.atteso.txt`.

**Verifica Indipendente**: Eseguire tutti i 13 file `.calvino` delle 4 discipline scientifiche con `@calvino/nucleo` confrontando l'output con i rispettivi `.atteso.txt` e verificando `haCreatoTela()` / `haCreatoMondo()` per gli esempi visivi.

### Implementazione per Storia Utente 1

- [X] T007 [P] [US1] Scrivere i 4 esempi di Matematica con relativi `.atteso.txt` in `esempi/matematica/` (`fibonacci.calvino`, `crivello_primi.calvino`, `pi_montecarlo.calvino`, `curva_koch.calvino`) secondo [data-model.md](data-model.md)
- [X] T008 [P] [US1] Scrivere i 3 esempi di Informatica con relativi `.atteso.txt` in `esempi/informatica/` (`ricerca_binaria.calvino`, `ordinamento_fusione.calvino`, `gioco_della_vita.calvino`) secondo [data-model.md](data-model.md)
- [X] T009 [P] [US1] Scrivere i 3 esempi di Fisica con relativi `.atteso.txt` in `esempi/fisica/` (`moto_parabolico.calvino`, `pendolo_armonico.calvino`, `moto_browniano.calvino`) secondo [data-model.md](data-model.md)
- [X] T010 [P] [US1] Scrivere i 3 esempi di Biologia con relativi `.atteso.txt` in `esempi/biologia/` (`crescita_logistica.calvino`, `formiche_feromoni.calvino`, `ecosistema_lupi_pecore.calvino`) secondo [data-model.md](data-model.md)
- [X] T011 [US1] Creare `esempi/catalogo.json` con le 5 categorie e i metadati in italiano dei 13 esempi scientifici secondo [data-model.md](data-model.md) (`CategoriaEsempio.id`, `CategoriaEsempio.etichetta`, `CategoriaEsempio.descrizione`, `EsempioDidattico.id`, `EsempioDidattico.titolo`, `EsempioDidattico.categoria`, `EsempioDidattico.livello`, `EsempioDidattico.modalita`, `EsempioDidattico.descrizione`, `EsempioDidattico.percorsoFile`) (dipende da T007, T008, T009, T010)
- [X] T012 [US1] Eseguire `node scripts/genera-catalogo-esempi.mjs` per generare `packages/nucleo/src/esempi/datiCatalogo.ts` e verificare che tutti i 13 esempi compilino ed eseguano in modo deterministico con output identico ai file `.atteso.txt` (dipende da T006, T011)

**Checkpoint MVP**: Le quattro discipline scientifiche dispongono di 13 esempi completi, deterministi e verificati.

---

## Fase 4: Storia Utente 2 - Esempi ispirati a *Tutte le cosmicomiche* conformi al Principio VI (Priorità: P1)

**Obiettivo**: Scrivere e integrare i 5 esempi ispirati alle idee scientifiche di *Tutte le cosmicomiche*, nel rispetto rigoroso del diritto d'autore (solo titolo del racconto, raccolta e spiegazione scientifica originale).

**Verifica Indipendente**: Eseguire tutti i 5 file `.calvino` in `esempi/cosmicomiche/`, verificarne l'output deterministico `.atteso.txt`, la creazione della tela/mondo e l'assenza totale di citazioni o parafrasi delle opere di Italo Calvino.

### Implementazione per Storia Utente 2

- [X] T013 [P] [US2] Scrivere i 5 esempi *Cosmicomiche* con relativi `.atteso.txt` in `esempi/cosmicomiche/` (`tutto_in_un_punto.calvino`, `distanza_luna.calvino`, `spirale_logaritmica.calvino`, `mitosi_cellulare.calvino`, `accrescimento_cristalli.calvino`) nel pieno rispetto del Principio VI secondo [data-model.md](data-model.md)
- [X] T014 [US2] Aggiungere in `esempi/catalogo.json` i metadati e i campi `RiferimentoCosmicomiche` dei 5 esempi rispettando [data-model.md](data-model.md) (`EsempioDidattico.riferimento`, `RiferimentoCosmicomiche.racconto`, `RiferimentoCosmicomiche.libro`, `RiferimentoCosmicomiche.ideaScientifica`) (dipende da T011, T013)
- [X] T015 [US2] Rieseguire `node scripts/genera-catalogo-esempi.mjs` per aggiornare `packages/nucleo/src/esempi/datiCatalogo.ts` con tutti i 18 esempi e verificare l'esecuzione deterministica di tutti i 5 esempi *Cosmicomiche* (dipende da T012, T014)

**Checkpoint**: Raccolta completa di 18 esempi (4+3+3+3+5) generata e verificata nel nucleo.

---

## Fase 5: Storia Utente 3 - Comandi `/esempi` e `/esempio` in CLI e Console Web + UI cliccabile (Priorità: P2)

**Obiettivo**: Integrare `/esempi`, `/esempi <categoria>`, `/esempio <id>` e l'aggiornamento di `/aiuto` in entrambe le console (`@calvino/cli` e `@calvino/web`), con pulsante rapido `Esempi (/esempi)` e voci cliccabili nella console web e avviso italiano nella CLI per gli esempi visivi.

**Verifica Indipendente**: Verificare `/esempi`, `/esempi cosmicomiche`, `/esempio fibonacci`, `/esempio spirale_logaritmica`, `/esegui` successivo nella CLI (`packages/cli/test/console.test.ts`), più il pulsante `Esempi (/esempi)`, il clic su un esempio e la transizione grafica ↔ agenti nella console web (`packages/web/test/vistaDom.test.ts`).

### Implementazione per Storia Utente 3

- [X] T016 [US3] Estendere `FileCaricato` con `FileCaricato.daCatalogo` ([data-model.md](data-model.md)) e implementare `/esempi [categoria]`, `/esempio <id>`, `/esegui` da catalogo, aggiornamento `/aiuto` e nota visiva italiana in `packages/cli/src/comandi.ts` e `packages/cli/src/console.ts` secondo [contracts/catalogo-esempi.md](contracts/catalogo-esempi.md) (dipende da T015)
- [X] T017 [P] [US3] Aggiungere la variante `VoceTrascrizione.catalogoEsempi` (`categoriaFiltro`, `esempi`) in `packages/web/src/tipi.ts` rispettando [data-model.md](data-model.md) e [contracts/catalogo-esempi.md](contracts/catalogo-esempi.md) (dipende da T006)
- [X] T018 [US3] Implementare `/esempi [categoria]`, `/esempio <id>` (con scheda introduttiva, azzeramento pulito via `eseguiFile`, aggiornamento `fileAttivo` e `programmaSalvabile` per `/salva` e `/esegui`) e aggiornare `COMANDI_WEB_NOTI` e `testoAiutoWeb()` in `packages/web/src/comandi.ts` secondo [contracts/catalogo-esempi.md](contracts/catalogo-esempi.md) (dipende da T015, T017)
- [X] T019 [US3] Aggiungere il rendering DOM puro (zero `innerHTML`) della voce `catalogoEsempi` con pulsanti cliccabili `Esegui` per ogni esempio e il pulsante rapido `Esempi (/esempi)` nella barra inferiore in `packages/web/src/vistaDom.ts`, con gli stili coerenti in `packages/web/src/stili/tema.css` secondo [contracts/catalogo-esempi.md](contracts/catalogo-esempi.md) (dipende da T018)
- [X] T020 [US3] Compilare tutti i workspace (`npm run build && npm run typecheck`) verificando l'assenza di errori e l'integrità del lazy loading di `p5.js` (dipende da T016, T019)

**Checkpoint**: Entrambe le console espongono la raccolta completa di 18 esempi con esperienza coerente.

---

## Fase 6: Storia Utente 4 - Gestione errori in italiano e protezione stato sessione (Priorità: P2)

**Obiettivo**: Garantire messaggi di errore didattici in italiano (con suggerimento sul nome più simile ed elenco delle 5 categorie) per ogni uso errato di `/esempi` e `/esempio`, preservando sempre variabili e stato della sessione attiva.

**Verifica Indipendente**: Eseguire i test di errore su `/esempio` senza argomento, `/esempio spirlae` (suggerimento `spirale_logaritmica`), `/esempi astronomia` (elenco 5 categorie) sia in `packages/cli/test/console.test.ts` sia in `packages/web/test/controllore.test.ts`.

### Test e Verifica per Storia Utente 4

- [X] T021 [P] [US4] Estendere `packages/cli/test/console.test.ts` verificando `/esempi`, `/esempi cosmicomiche`, `/esempio fibonacci`, `/esegui` dopo `/esempio`, avviso italiano per esempi grafici/agenti ed errori con suggerimento e preservazione delle variabili di sessione (dipende da T020)
- [X] T022 [P] [US4] Estendere `packages/web/test/controllore.test.ts` verificando `/esempi`, `/esempi fisica`, `/esempio` valido, normalizzazione maiuscole/spazi, errori con suggerimento (`Forse intendevi ...`), elenco delle 5 categorie su categoria non valida e preservazione dello stato sessione (dipende da T020)
- [X] T023 [P] [US4] Estendere `packages/web/test/vistaDom.test.ts` verificando il pulsante rapido `Esempi (/esempi)`, il clic su un esempio dalla trascrizione, il salvataggio `/salva` dopo `/esempio` e la transizione pulita da un esempio grafico a uno ad agenti (dipende da T020)

**Checkpoint**: Tutte le interazioni valide ed errate su CLI e console web sono coperte da test automatici.

---

## Fase 7: Storia Utente 5 - Verifica automatica integrale, parità disco, audit I & VI e sito legacy (Priorità: P1)

**Obiettivo**: Verificare automaticamente in `npm test` tutti i 18 file `.calvino` in `esempi/`, la parità byte-per-byte con `CATALOGO_ESEMPI`, il determinismo su esecuzioni ripetute, la conformità ai Principi I e VI e l'integrità assoluta del sito legacy.

**Verifica Indipendente**: Eseguire `packages/nucleo/test/esempi/catalogo.test.ts`, `packages/web/test/integrita.test.ts` e `git status` sul sito legacy.

### Implementazione e Verifica per Storia Utente 5

- [X] T024 [US5] Creare `packages/nucleo/test/esempi/catalogo.test.ts` che: esegue tutti i 18 file `.calvino` in `esempi/` verificando il match esatto con `.atteso.txt`, verifica il determinismo su doppia esecuzione, verifica `haCreatoTela()` / `haCreatoMondo()` per esempi visivi, verifica la parità byte-per-byte tra disco e `CATALOGO_ESEMPI` e controlla la copertura di categorie/livelli/modalità (`SC-001`, `SC-002`) (dipende da T015)
- [X] T025 [US5] Includere in `packages/nucleo/test/esempi/catalogo.test.ts` l'audit automatico di conformità al Principio I (metadati/schede in italiano, zero gergo inglese esposto) e al Principio VI (campo `riferimento` obbligatorio sulle sole `cosmicomiche`, assenza di citazioni o formule di affiliazione/patrocinio) (dipende da T024)
- [X] T026 [US5] Verificare con `git status --short -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip` l'assenza di modifiche al sito legacy e confermare `dependencies: {}` in `packages/nucleo/package.json` (dipende da T020)

**Checkpoint**: Suite automatica completa attiva su tutti i 18 esempi e piena conformità costituzionale.

---

## Fase 8: Rifinitura e Validazione Finale

**Scopo**: Eseguire la validazione end-to-end di [quickstart.md](quickstart.md) e verificare zero regressioni su tutte le Tappe 1–5.

- [X] T027 Eseguire la validazione completa di [quickstart.md](quickstart.md): `node scripts/genera-catalogo-esempi.mjs`, `npm run build`, `npm run typecheck`, `npm test` e smoke test CLI deterministico su `esempi/matematica/fibonacci.calvino` e `esempi/cosmicomiche/tutto_in_un_punto.calvino`
- [X] T028 Eseguire controllo `grep -rn "innerHTML\|outerHTML\|insertAdjacentHTML" packages/web/src/` e contrassegnare tutti i task `T001`–`T028` come completati in `specs/005-raccolta-esempi/tasks.md`

---

## Dipendenze e Ordine di Esecuzione

### Grafo Sintetico

```text
Fase 1 (Struttura) ──▶ Fase 2 (Fondamenta catalogo nucleo + generatore)
                              │
                              ▼
                        Fase 3 (US1: 13 esempi scientifici — MVP)
                              │
                              ▼
                        Fase 4 (US2: 5 esempi Cosmicomiche)
                              │
                  ┌───────────┴───────────┐
                  ▼                       ▼
            Fase 5 (US3: CLI + Web)  Fase 7 (US5: Suite 18 esempi + Audit)
                  │                       │
                  ▼                       │
            Fase 6 (US4: Test CLI/Web)    │
                  └───────────┬───────────┘
                              ▼
                        Fase 8 (Validazione quickstart)
```

---

## Esempi di Esecuzione in Parallelo

### Fase 3 (US1 — 4 discipline scientifiche in parallelo)
```text
T007 [P] [US1] 4 esempi Matematica in esempi/matematica/
T008 [P] [US1] 3 esempi Informatica in esempi/informatica/
T009 [P] [US1] 3 esempi Fisica in esempi/fisica/
T010 [P] [US1] 3 esempi Biologia in esempi/biologia/
```

### Fase 6 (US4 — 3 suite di test console in parallelo)
```text
T021 [P] [US4] Test CLI in packages/cli/test/console.test.ts
T022 [P] [US4] Test controllore web in packages/web/test/controllore.test.ts
T023 [P] [US4] Test DOM web in packages/web/test/vistaDom.test.ts
```

---

## Strategia di Implementazione

1. **MVP Incrementale**: Completare Fasi 1–3 (`T001`–`T012`) per avere l'infrastruttura del catalogo e i 13 esempi scientifici verificati.
2. **Identità Culturale**: Completare Fase 4 (`T013`–`T015`) con i 5 esempi *Cosmicomiche* conformi al Principio VI.
3. **Esperienza Unificata CLI + Web**: Completare Fasi 5–6 (`T016`–`T023`) con i comandi `/esempi`, `/esempio`, UI cliccabile e test di errore.
4. **Garanzia Automatica**: Completare Fasi 7–8 (`T024`–`T028`) con esecuzione automatica di tutti i 18 esempi, audit costituzionale e validazione completa di [quickstart.md](quickstart.md).
