---

description: "Elenco attività per l'implementazione della Tappa 6: Plugin per Visual Studio Code"
---

# Elenco Attività: Plugin per Visual Studio Code — Tappa 6

**Input**: Documenti di design da `specs/006-plugin-vscode/`
**Prerequisiti**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/plugin-vscode.md](contracts/plugin-vscode.md), [quickstart.md](quickstart.md)
**Test**: Obbligatori per il Principio V della [Costituzione](../../.specify/memory/constitution.md) e `FR-011` (diagnostica su tutti i 18 esempi + casi di errore, completamento, hover, esecutore, attivazione completa con host VS Code fittizio, validazione grammatica/snippet/manifesto e audit Principi I e VI).

**Organizzazione**: Le attività sono raggruppate per Storia Utente (`US1`–`US5`) per sviluppo e verifica incrementali e indipendenti.

## Formato: `[ID] [P?] [US#?] Descrizione con percorso file`

- **[P]**: Eseguibile in parallelo (file diversi, nessuna dipendenza da attività incomplete)
- **[US#]**: Storia Utente di appartenenza (`US1`, `US2`, `US3`, `US4`, `US5`)
- I percorsi fanno riferimento alla struttura definita in [plan.md](plan.md)

## Convenzioni di Percorso

- Nuovo workspace estensione: `packages/vscode/`
- Servizi puri e adattatore VS Code: `packages/vscode/src/`
- Risorse dichiarative VS Code: `packages/vscode/package.json`, `language-configuration.json`, `syntaxes/`, `snippets/`
- Test automatici: `packages/vscode/test/`
- **VINCOLI NON NEGOZIABILI**:
  - Nessuna nuova dipendenza runtime in `packages/nucleo/package.json` (`dependencies: {}`)
  - Riuso diretto di `@calvino/nucleo` senza duplicare regole semantiche, errori o esempi (Principio III)
  - Rispetto assoluto del Principio VI (zero citazioni, parafrasi o immagini vietate)
  - Nessuna modifica o rimozione ai file del sito legacy (Principio VII).

---

## Fase 1: Configurazione Iniziale

**Scopo**: Inizializzare il workspace `packages/vscode` e integrarlo negli script `build` e `typecheck` del monorepo senza aggiungere dipendenze npm esterne.

- [X] T001 Creare la struttura delle cartelle `packages/vscode/src/`, `packages/vscode/syntaxes/`, `packages/vscode/snippets/`, `packages/vscode/scripts/` e `packages/vscode/test/` secondo [plan.md](plan.md)
- [X] T002 [P] Creare `packages/vscode/tsconfig.json` (TypeScript `strict`, riferimento a `../nucleo`) e aggiornare gli script `build` e `typecheck` nel `package.json` di radice per includere `packages/vscode`
- [X] T003 [P] Creare lo script di bundling `packages/vscode/scripts/bundle.mjs` basato su `esbuild` (`dist/estensione.cjs`, formato CommonJS, `--external:vscode`, `@calvino/nucleo` incorporato) secondo [research.md](research.md)

**Checkpoint**: Struttura del workspace e pipeline di build/typecheck pronte.

---

## Fase 2: Fondamenta (Contratti Strutturali VS Code)

**Scopo**: Definire le interfacce strutturali minime compatibili con l'API di Visual Studio Code per consentire compilazione `strict` e test completi senza finestra grafica.

**⚠️ CRITICO**: Prerequisito per i servizi e l'adattatore `estensione.ts`.

- [X] T004 Definire i tipi strutturali minimi dell'API di Visual Studio Code (`ApiVscode`, `DocumentoTestoVscode`, `CollezioneDiagnosticaVscode`, `CanaleOutputVscode`, `ContestoEstensioneVscode`, ecc.) in `packages/vscode/src/tipiVscode.ts`
- [X] T005 Verificare che la baseline di `packages/vscode/` risolva correttamente `@calvino/nucleo` tramite `tsconfig.json` (dipende da T002, T004)

**Checkpoint**: Fondamenta pronte per lo sviluppo incrementale delle 5 Storie Utente.

---

## Fase 3: Storia Utente 1 - Riconoscimento linguaggio, evidenziazione sintassi e configurazione editor (Priorità: P1) 🎯 MVP

**Obiettivo**: Rendere i file `.calvino` immediatamente riconosciuti, evidenziati con accuratezza e comodi da scrivere in Visual Studio Code.

**Verifica Indipendente**: Validare JSON, regex TextMate e configurazione in `packages/vscode/test/risorse.test.ts` verificando la copertura di tutte le parole chiave italiane, tipi, operatori logici, librerie, commenti e parentesi.

### Implementazione per Storia Utente 1

- [X] T006 [P] [US1] Creare il manifesto estensione `packages/vscode/package.json` (linguaggio `calvino` per `.calvino`, grammatica, snippet, 3 comandi in italiano e pulsante titolo editor `calvino.eseguiFile`) secondo [contracts/plugin-vscode.md](contracts/plugin-vscode.md)
- [X] T007 [P] [US1] Creare `packages/vscode/language-configuration.json` con commenti `//` e `/* */`, parentesi, `autoClosingPairs`, `surroundingPairs` e regole di indentazione/folding per blocchi `{ ... }`
- [X] T008 [P] [US1] Creare la grammatica TextMate `packages/vscode/syntaxes/calvino.tmLanguage.json` (`source.calvino`) coprendo commenti, stringhe con escape, numeri, tutte le parole chiave italiane, operatori `e`/`o`/`non`, letterali `vero`/`falso`/`nullo`, tipi (`numero`, `testo`, `booleano`, `vuoto`, `qualsiasi`, `Lista`, `Agente`, `Cella`) e librerie (`Matematica`, `Grafica`, `Agenti`)

**Checkpoint MVP**: Evidenziazione sintassi e configurazione editor per `.calvino` complete.

---

## Fase 4: Storia Utente 2 - Diagnostica didattica in tempo reale dal nucleo unico (Priorità: P1)

**Obiettivo**: Analizzare documenti `.calvino` usando esclusivamente `verifica(...)` di `@calvino/nucleo` e mappare riga, colonna, lunghezza, spiegazione e suggerimento in italiano in `SegnalazioneEditor[]`.

**Verifica Indipendente**: Verificare in `packages/vscode/test/servizi.test.ts` che tutti i 18 esempi della Tappa 5 producano 0 segnalazioni e che gli errori lessicali, sintattici e di tipo riportino coordinate 0-based e testi esatti.

### Implementazione per Storia Utente 2

- [X] T009 [US2] Implementare `analizzaDocumentoCalvino(sorgente, origine)` in `packages/vscode/src/diagnostica.ts` delegando a `verifica` di `@calvino/nucleo` e rispettando [data-model.md](data-model.md) (`SegnalazioneEditor.codice`, `SegnalazioneEditor.categoria`, `SegnalazioneEditor.rigaInizio`, `SegnalazioneEditor.colonnaInizio`, `SegnalazioneEditor.rigaFine`, `SegnalazioneEditor.colonnaFine`, `SegnalazioneEditor.messaggio`, `SegnalazioneEditor.sorgente`) (dipende da T005)
- [X] T010 [US2] Implementare l'aggiornamento diagnostico con debounce (`250 ms`), verifica immediata su apertura/salvataggio e rimozione su chiusura documento in `packages/vscode/src/estensione.ts` (o helper dedicato collegato in `estensione.ts`) (dipende da T009)

**Checkpoint**: Diagnostica in tempo reale 100% allineata al nucleo unico.

---

## Fase 5: Storia Utente 3 - Completamento automatico, hover e frammenti in italiano (Priorità: P1)

**Obiettivo**: Offrire assistenza contestuale completa in italiano per parole chiave, tipi, funzioni globali, `Matematica.*`, `Grafica.*`, `Agenti.*`, colori italiani e 10 snippet pronti.

**Verifica Indipendente**: Verificare in `packages/vscode/test/servizi.test.ts` e `risorse.test.ts` completamento generale, dopo `.` sulle 3 librerie, colori italiani, assenza di completamento nei commenti, hover su parole chiave/funzioni e validità dei 10 snippet.

### Implementazione per Storia Utente 3

- [X] T011 [P] [US3] Implementare il catalogo italiano di assistenza (`VOCI_PAROLE_CHIAVE`, `VOCI_TIPI`, `VOCI_GLOBALI`, `VOCI_LIBRERIE`, `VOCI_MEMBRI_MATEMATICA`, `VOCI_MEMBRI_GRAFICA`, `VOCI_MEMBRI_AGENTI`) in `packages/vscode/src/catalogoAssistenza.ts` rispettando [data-model.md](data-model.md) (`VoceAssistenza.nome`, `VoceAssistenza.spazioNomi`, `VoceAssistenza.tipo`, `VoceAssistenza.firma`, `VoceAssistenza.descrizione`, `VoceAssistenza.inserimento`) e [contracts/plugin-vscode.md](contracts/plugin-vscode.md)
- [X] T012 [P] [US3] Creare i 10 frammenti pronti in italiano (`funzione`, `se`, `se-altrimenti`, `per`, `per-di`, `mentre`, `scegli`, `stampa`, `tela`, `mondo`) in `packages/vscode/snippets/calvino.json`
- [X] T013 [US3] Implementare il motore di completamento contestuale `calcolaCompletamenti(testo, riga, colonna)` in `packages/vscode/src/completamento.ts` (riutilizzando `COLORI_ITALIANI` da `@calvino/nucleo`, blocco nei commenti, membri dopo `.`) secondo [contracts/plugin-vscode.md](contracts/plugin-vscode.md) (dipende da T011)
- [X] T014 [US3] Implementare il motore di guida al passaggio del mouse `calcolaHover(testo, riga, colonna)` in `packages/vscode/src/hover.ts` rispettando [data-model.md](data-model.md) (`SchedaHover.titolo`, `SchedaHover.contenutoMarkdown`) e [contracts/plugin-vscode.md](contracts/plugin-vscode.md) (dipende da T011)

**Checkpoint**: Completamento, hover e snippet in italiano completi e testabili.

---

## Fase 6: Storia Utente 4 - Esecuzione file, apertura esempi ed entrypoint estensione (Priorità: P2)

**Obiettivo**: Permettere di eseguire file `.calvino` (anche non salvati) nel pannello `Calvino`, forzare la verifica manuale e aprire con un clic qualsiasi dei 18 esempi di serie della Tappa 5.

**Verifica Indipendente**: Verificare `eseguiDocumentoCalvino`, `creaVociQuickPickEsempi` e i 3 comandi (`calvino.eseguiFile`, `calvino.verificaFile`, `calvino.apriEsempio`) in `packages/vscode/test/servizi.test.ts` ed `estensione.test.ts`.

### Implementazione per Storia Utente 4

- [X] T015 [P] [US4] Implementare `eseguiDocumentoCalvino(sorgente, origine, maxPassiEsecuzione)` in `packages/vscode/src/esecutore.ts` delegando a `esegui` e ai driver registratori di `@calvino/nucleo` e rispettando [data-model.md](data-model.md) (`RisultatoEsecuzioneEditor.successo`, `RisultatoEsecuzioneEditor.righeOutput`, `RisultatoEsecuzioneEditor.erroriFormattati`, `RisultatoEsecuzioneEditor.haUsatoGrafica`, `RisultatoEsecuzioneEditor.haUsatoAgenti`)
- [X] T016 [P] [US4] Implementare `creaVociQuickPickEsempi()` in `packages/vscode/src/esempi.ts` sopra `CATALOGO_ESEMPI` e `CATEGORIE_ESEMPI` di `@calvino/nucleo` rispettando [data-model.md](data-model.md) (`VoceQuickPickEsempio.id`, `VoceQuickPickEsempio.label`, `VoceQuickPickEsempio.description`, `VoceQuickPickEsempio.detail`)
- [X] T017 [US4] Completare `packages/vscode/src/estensione.ts` (`attivaEstensione(contesto, apiVscode)`, `activate`, `deactivate`) collegando diagnostica, completamento, hover, i 3 comandi (`calvino.eseguiFile`, `calvino.verificaFile`, `calvino.apriEsempio`) e il canale output `Calvino`, più le esportazioni di test in `packages/vscode/src/index.ts` (dipende da T010, T013, T014, T015, T016)
- [X] T018 [P] [US4] Scrivere la guida d'uso e installazione locale interamente in italiano (conforme al Principio VI) in `packages/vscode/README.md`

**Checkpoint**: Estensione completa, compilabile in `dist/estensione.cjs` e pronta per la verifica automatica.

---

## Fase 7: Storia Utente 5 - Suite di Test Automatici, Audit I & VI e Integrità Sito Legacy (Priorità: P1)

**Obiettivo**: Coprire con test automatici rapidi tutti i servizi, l'attivazione VS Code, le risorse dichiarative, i 18 esempi ufficiali, la conformità ai Principi I e VI e l'integrità del sito legacy.

**Verifica Indipendente**: Eseguire `npm run build && npm run typecheck && npm test` verificando il 100% di test verdi e zero modifiche ai file legacy.

### Test e Verifica per Storia Utente 5

- [X] T019 [P] [US5] Creare `packages/vscode/test/servizi.test.ts` verificando: 0 falsi positivi diagnostici su tutti i 18 esempi di serie (`SC-001`), errori lessicali/sintattici/di tipo con riga/colonna/suggerimento, completamento su tutti i contesti (`Matematica.`, `Grafica.`, `Agenti.`, colori italiani, commenti), hover, esecutore (testo, grafica, agenti, errore runtime, ciclo infinito) e 18 voci QuickPick esempi (dipende da T017)
- [X] T020 [P] [US5] Creare `packages/vscode/test/estensione.test.ts` verificando `attivaEstensione` con un host `ApiVscode` fittizio (apertura/modifica debounced/salvataggio/chiusura documenti, `calvino.eseguiFile` su file valido/non-calvino/errore, `calvino.verificaFile`, `calvino.apriEsempio` con apertura documento senza titolo `calvino`) (dipende da T017)
- [X] T021 [P] [US5] Creare `packages/vscode/test/risorse.test.ts` validando JSON e coerenza di `package.json`, `language-configuration.json`, `syntaxes/calvino.tmLanguage.json` (regex compilabili e copertura parole chiave/tipi/librerie) e `snippets/calvino.json` (almeno 8 snippet validi senza OOP), più audit Principi I e VI e verifica riuso diretto di `@calvino/nucleo` (dipende da T006, T007, T008, T012, T018)
- [X] T022 [US5] Verificare con `git status --short -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip` l'integrità del sito legacy e confermare `dependencies: {}` in `packages/nucleo/package.json`

**Checkpoint**: Suite automatica completa dell'estensione verde senza regressioni sulle Tappe 1–5.

---

## Fase 8: Rifinitura e Validazione Finale

**Scopo**: Eseguire la validazione end-to-end di [quickstart.md](quickstart.md) e verificare il bundle `dist/estensione.cjs`.

- [X] T023 Eseguire `npm run build`, `npm run typecheck`, `npm test` e verificare che `packages/vscode/dist/estensione.cjs` esista e sia caricabile con successo in Node.js (con `vscode` stubbed) esportando `activate` e `deactivate`
- [X] T024 Contrassegnare tutti i task `T001`–`T024` come completati in `specs/006-plugin-vscode/tasks.md` e verificare tutti i criteri `SC-001`–`SC-005`

---

## Dipendenze e Ordine di Esecuzione

### Grafo Sintetico

```text
Fase 1 (Workspace + bundle) ──▶ Fase 2 (tipiVscode)
                                       │
          ┌────────────────────────────┼────────────────────────────┐
          ▼                            ▼                            ▼
    Fase 3 (US1: Grammatica)     Fase 4 (US2: Diagnostica)    Fase 5 (US3: Completamento/Hover/Snippet)
          │                            │                            │
          └────────────────────────────┴──────────────┬─────────────┘
                                                      ▼
                                        Fase 6 (US4: Esecutore, Esempi, estensione.ts)
                                                      │
                                                      ▼
                                        Fase 7 (US5: Suite test + Audit + Legacy)
                                                      │
                                                      ▼
                                        Fase 8 (Validazione quickstart + bundle)
```

---

## Esempi di Esecuzione in Parallelo

### Fase 3 (US1 — 3 asset dichiarativi in parallelo)
```text
T006 [P] [US1] Manifesto packages/vscode/package.json
T007 [P] [US1] Configurazione packages/vscode/language-configuration.json
T008 [P] [US1] Grammatica TextMate packages/vscode/syntaxes/calvino.tmLanguage.json
```

### Fase 7 (US5 — 3 suite di test in parallelo)
```text
T019 [P] [US5] Test servizi puri in packages/vscode/test/servizi.test.ts
T020 [P] [US5] Test integrazione attivaEstensione in packages/vscode/test/estensione.test.ts
T021 [P] [US5] Validazione risorse e audit I & VI in packages/vscode/test/risorse.test.ts
```

---

## Strategia di Implementazione

1. **MVP**: Fasi 1–3 (`T001`–`T008`) per il workspace, la grammatica TextMate e il manifesto VS Code.
2. **Intelligenza dal Nucleo Unico**: Fasi 4–5 (`T009`–`T014`) per diagnostica live, completamento, hover e 10 snippet in italiano.
3. **Esecuzione e Catalogo Esempi**: Fase 6 (`T015`–`T018`) per i 3 comandi e il bundle CommonJS `dist/estensione.cjs`.
4. **Garanzia Automatica**: Fasi 7–8 (`T019`–`T024`) per la suite completa di test, verifica bundle e integrità del sito legacy.
