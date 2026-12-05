# Ricerca Tecnica: Plugin per Visual Studio Code (Tappa 6)

**Funzionalità**: `006-plugin-vscode`
**Data**: 2026-12-05

## 1. Formato di Distribuzione e Bundle dell'Estensione VS Code

- **Decisione**: Creare il workspace `packages/vscode` (`calvino-vscode`), con entrypoint compilato in un unico bundle CommonJS autoconclusivo (`dist/estensione.cjs`) tramite `esbuild` (già installato nel monorepo tramite Vite) con `--external:vscode`.
- **Motivazione**:
  - L'extension host di Visual Studio Code carica nativamente moduli CommonJS con dipendenza esterna `"vscode"`.
  - `@calvino/nucleo` è un pacchetto ESM puro con `dependencies: {}`; il bundling con `esbuild` incorpora `@calvino/nucleo` dentro `dist/estensione.cjs` così l'estensione è immediatamente eseguibile con `code --extensionDevelopmentPath=packages/vscode` o confezionabile in `.vsix` senza dipendenze runtime esterne.
  - Non richiede nuove dipendenze npm da scaricare.
- **Alternative valutate**:
  - *Compilazione solo `tsc` senza bundle*: l'extension host VS Code in CJS non può caricare direttamente `@calvino/nucleo` ESM tramite `require()` senza configurazioni fragili e richiede `node_modules` al seguito nel `.vsix`. Scartata.
  - *Introdurre `webpack` o `tsup`*: aggiungerebbe nuove dipendenze esterne quando `esbuild` è già presente e velocissimo. Scartata.

## 2. Architettura Testabile Senza Finestra Grafica di VS Code

- **Decisione**: Separare nettamente:
  1. **Moduli di dominio puri** (`diagnostica.ts`, `catalogoAssistenza.ts`, `completamento.ts`, `hover.ts`, `esecutore.ts`, `esempi.ts`) che importano direttamente `@calvino/nucleo` e non dipendono da `vscode`.
  2. **Adattatore sottile VS Code** (`estensione.ts` + tipi strutturali minimi in `tipiVscode.ts`) che espone `attivaEstensione(contesto, apiVscode)` oltre ai classici `activate(contesto)` / `deactivate()`.
- **Motivazione**:
  - Permette di testare in Vitest sia ogni singolo servizio puro sia l'intero ciclo di attivazione, debounce diagnostico, comandi, canale output `Calvino` e QuickPick esempi mediante un host `ApiVscode` fittizio, senza dipendere da Electron o da un display X11/Wayland (Principio V).
  - Riduce al minimo il codice non testabile e mantiene `packages/vscode` compilabile in TypeScript `strict` senza scaricare `@types/vscode`.
- **Alternative valutate**:
  - *Test basati su `@vscode/test-electron`*: richiede download del binario VS Code (~150 MB) e display grafico, lento e fragile in CI/ambienti headless. Scartata.

## 3. Riuso Integrale del Nucleo Unico (Principio III)

- **Decisione**:
  - La diagnostica in tempo reale chiama direttamente `verifica(sorgente, origine)` da `@calvino/nucleo`.
  - L'esecuzione file chiama direttamente `esegui(sorgente, { origine, driverGrafico, driverAgenti })` con `creaDriverGraficoRegistratore()` e `creaDriverAgentiRegistratore()`, formattando risultati ed errori con `formattaValore` e `formattaDiagnosticaTesto`.
  - Il comando `Calvino: Apri un esempio` legge direttamente `CATEGORIE_ESEMPI` e `CATALOGO_ESEMPI` (18 esempi della Tappa 5) da `@calvino/nucleo`.
  - I suggerimenti di colore riutilizzano `COLORI_ITALIANI` da `@calvino/nucleo`.
- **Motivazione**: Garantisce coerenza al 100% tra CLI, console web ed editor Visual Studio Code senza alcuna duplicazione di regole semantiche, errori o esempi.

## 4. Grammatica TextMate, Configurazione Linguaggio e Snippet

- **Decisione**:
  - Fornire `syntaxes/calvino.tmLanguage.json` (`scopeName: "source.calvino"`) coprendo commenti `//` e `/* ... */`, stringhe con escape, numeri interi/decimali, parole chiave italiane (`costante`, `variabile`, `funzione`, `se`, `altrimenti`, `mentre`, `per`, `di`, `ritorna`, `interrompi`, `continua`, `scegli`, `caso`, `predefinito`, `tipo`), operatori logici testuali (`e`, `o`, `non`), letterali (`vero`, `falso`, `nullo`), tipi (`numero`, `testo`, `booleano`, `vuoto`, `qualsiasi`, `Lista`, `Agente`, `Cella`) e librerie (`Matematica`, `Grafica`, `Agenti`).
  - Fornire `language-configuration.json` per commenti, parentesi, coppie automatiche e ripiegamento.
  - Fornire `snippets/calvino.json` con 10 frammenti didattici in italiano (inclusi tela `Grafica` e mondo `Agenti`).
- **Motivazione**: Copre tutti i requisiti `US1` e `US3` in modo dichiarativo e standard per Visual Studio Code, con validazione automatica JSON/regex nei test.
