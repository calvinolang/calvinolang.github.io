# Piano di Implementazione: Plugin per Visual Studio Code (Tappa 6)

**Branch**: `006-plugin-vscode` | **Data**: 2026-12-05 | **Specifica**: [spec.md](spec.md)
**Input**: Specifica funzionale da `specs/006-plugin-vscode/spec.md`

## Riepilogo

Realizzare l'estensione ufficiale di Visual Studio Code per Calvino nel workspace `packages/vscode` (`calvino-vscode`), interamente in italiano e costruita direttamente sopra `@calvino/nucleo` senza duplicazione di regole semantiche, diagnostiche o esempi. Il plugin fornisce grammatica TextMate e configurazione editor per i file `.calvino`, diagnostica reattiva in tempo reale, completamento automatico e schede hover per tutte le librerie (`Matematica`, `Grafica`, `Agenti`) e parole chiave, 10 snippet didattici, esecuzione diretta con pannello output `Calvino` e accesso integrato ai 18 esempi della Tappa 5, con bundle CommonJS autoconclusivo (`dist/estensione.cjs`) e copertura automatica completa in Vitest.

## Contesto Tecnico

**Linguaggio / Versione**: TypeScript 5.7+ (`strict`), Node.js `>= 22.0.0`
**Dipendenze Primarie**: `@calvino/nucleo` (workspace interno); bundler `esbuild` (già installato nel monorepo tramite Vite) per produrre `dist/estensione.cjs` (`--bundle --platform=node --format=cjs --external:vscode`); zero nuove dipendenze npm esterne
**Archiviazione**: Asset dichiarativi JSON standard VS Code (`package.json`, `language-configuration.json`, `syntaxes/calvino.tmLanguage.json`, `snippets/calvino.json`) + `README.md` in italiano
**Testing**: Vitest 3 (`vitest run`) su servizi puri + test di integrazione dell'adattatore `attivaEstensione` mediante host `ApiVscode` fittizio + validazione JSON/regex e audit costituzionale
**Piattaforma Target**: Visual Studio Code `^1.85.0` (Windows, macOS, Linux)
**Tipo di Progetto**: Nuovo workspace `packages/vscode` nel monorepo esistente (`workspaces: ["packages/*"]`)
**Obiettivi di Prestazione**: Verifica diagnostica `< 50 ms` sui programmi didattici, debounce `250 ms` durante la digitazione, esecuzione programmi didattici `< 1 s`
**Vincoli**: Zero dipendenze in `@calvino/nucleo` (`dependencies: {}`), zero duplicazione del nucleo (Principio III), 100% italiano (Principio I), zero citazioni/immagini vietate (Principio VI), integrità totale del sito legacy (Principio VII)
**Ambito / Scala**: 1 estensione VS Code completa (3 comandi, 10 snippet, grammatica TextMate, 100+ voci di assistenza in italiano per completamento/hover, integrazione catalogo 18 esempi)

## Verifica Costituzionale

*GATE: Verificata prima della Fase 0 e confermata dopo il design di Fase 1.*

| Principio | Requisito | Esito Pre-Design | Esito Post-Design | Evidenza nel Design |
| --- | --- | :---: | :---: | --- |
| **I. Italiano Integrale** | 100% italiano in comandi, etichette, completamenti, hover, snippet, diagnostiche, output e README | PASS | PASS | Tutti i testi UI, comandi `Calvino: ...`, voci di assistenza e documentazione sono interamente in italiano |
| **II. Sottoinsieme Procedurale/Funzionale TS** | Nessuna `class`, `this`, `new` negli snippet Calvino né nei moduli di dominio | PASS | PASS | Snippet e servizi scritti in stile procedurale/funzionale coerente |
| **III. Unico Nucleo dell'Interprete** | Diagnostica, esecuzione e catalogo esempi delegati direttamente a `@calvino/nucleo` | PASS | PASS | `diagnostica.ts`, `esecutore.ts`, `esempi.ts` e `completamento.ts` importano direttamente `@calvino/nucleo` |
| **IV. Didattica Prima delle Prestazioni** | Spiegazioni chiare per principianti in diagnostica, hover, completamento e snippet | PASS | PASS | Ogni voce di assistenza ha firma e spiegazione semplice; debounce morbido e limiti anti-ciclo infinito |
| **V. Verifica Basata su Esempi ed Errori** | Test automatici su tutti i 18 esempi, casi di errore, completamento, hover, comandi e grammatica | PASS | PASS | Suite completa in `packages/vscode/test/` eseguita ad ogni `npm test` |
| **VI. Diritto d'Autore (NON NEGOZIABILE)** | Nessun brano/citazione/parafrasi né copertine/illustrazioni/foto dell'autore o delle opere | PASS | PASS | Solo metadati conformi da `CATALOGO_ESEMPI`, nessuna immagine vietata nel manifesto o nel README; audit automatico nei test |
| **VII. Continuità del Sito Legacy** | Zero modifiche o rimozioni ai file del sito legacy e `calvino.zip` | PASS | PASS | Workspace isolato `packages/vscode/`, zero modifiche ai file legacy |
| **VIII. Artefatti Spec Kit in Italiano** | Tutti i documenti Spec Kit scritti in italiano | PASS | PASS | `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `tasks.md` in italiano |

Nessuna violazione costituzionale né deroga richiesta.

## Struttura del Progetto

### Documentazione (questa funzionalità)

```text
specs/006-plugin-vscode/
├── plan.md                        # Questo piano di implementazione
├── research.md                    # Decisioni architetturali (Fase 0)
├── data-model.md                  # Modello dati servizi editor (Fase 1)
├── quickstart.md                  # Guida rapida di validazione (Fase 1)
├── contracts/
│   └── plugin-vscode.md           # Contratti manifesto, servizi e comandi (Fase 1)
├── checklists/
│   └── requirements.md            # Checklist qualità specifica (16/16 PASS)
└── tasks.md                       # Elenco attività (generato da /speckit-tasks)
```

### Nuovo Workspace `packages/vscode/`

```text
packages/vscode/
├── package.json                   # Manifesto estensione VS Code + script build/typecheck
├── tsconfig.json                  # Configurazione TypeScript strict (references ../nucleo)
├── language-configuration.json    # Parentesi, commenti // e /* */, auto-chiusura, folding
├── README.md                      # Guida italiana all'uso e installazione locale in VS Code
├── syntaxes/
│   └── calvino.tmLanguage.json    # Grammatica TextMate completa per Calvino
├── snippets/
│   └── calvino.json               # 10 snippet didattici in italiano
├── scripts/
│   └── bundle.mjs                 # Script esbuild -> dist/estensione.cjs (--external:vscode)
├── src/
│   ├── tipiVscode.ts              # Tipi strutturali minimi compatibili con l'API VS Code
│   ├── diagnostica.ts             # Mappatura verifica(@calvino/nucleo) -> SegnalazioneEditor[]
│   ├── catalogoAssistenza.ts      # Catalogo italiano parole chiave, tipi, globali, Matematica/Grafica/Agenti
│   ├── completamento.ts           # Motore contestuale di completamento automatico
│   ├── hover.ts                   # Motore schede informative al passaggio del mouse
│   ├── esecutore.ts               # Esecuzione file tramite @calvino/nucleo + note Grafica/Agenti
│   ├── esempi.ts                  # Adattatore QuickPick sopra CATALOGO_ESEMPI
│   ├── estensione.ts              # Entrypoint activate/deactivate + attivaEstensione testabile
│   └── index.ts                   # Esportazioni per i test automatici
└── test/
    ├── servizi.test.ts            # Test diagnostica (18 esempi + errori), completamento, hover, esecutore, esempi
    ├── estensione.test.ts         # Test integrazione attivaEstensione con host VS Code fittizio
    └── risorse.test.ts            # Validazione manifesto, TextMate, language-configuration, snippet e audit I & VI
```

Aggiornamento minimo del monorepo:
- `package.json` (radice): aggiunge `--workspace=calvino-vscode` (o `packages/vscode`) negli script `build` e `typecheck`.

**Decisione sulla Struttura**: `packages/vscode` è un workspace naturale dentro `packages/*`, riutilizza `@calvino/nucleo` direttamente e produce il bundle `dist/estensione.cjs` pronto per VS Code senza impattare `@calvino/nucleo`, `@calvino/cli`, `@calvino/web` o il sito legacy.

## Monitoraggio della Complessità

Nessuna violazione costituzionale né eccezione architetturale da giustificare.
