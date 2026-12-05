# Guida Rapida di Validazione: Plugin per Visual Studio Code (Tappa 6)

**Funzionalità**: `006-plugin-vscode`
**Riferimenti**: [data-model.md](data-model.md) · [contracts/plugin-vscode.md](contracts/plugin-vscode.md)

## Prerequisiti

- Node.js `>= 22.0.0`
- Dipendenze del monorepo installate (`npm install`)

## 1. Compilazione, Bundle CommonJS e Controllo Tipi

```bash
npm run build
npm run typecheck
```

**Esito atteso**:
- `@calvino/nucleo`, `@calvino/cli`, `@calvino/web` e `calvino-vscode` compilano con 0 errori.
- Viene generato il bundle autoconclusivo `packages/vscode/dist/estensione.cjs` (con `vscode` esterno e `@calvino/nucleo` incorporato).

## 2. Suite di Test Automatici Completa

```bash
npm test
```

**Esito atteso**:
- Tutti i test di `packages/vscode/test/` passano:
  - 0 falsi positivi diagnostici su tutti i 18 esempi ufficiali della Tappa 5 (`SC-001`).
  - Rilevazione esatta di riga, colonna, spiegazione e suggerimento su errori lessicali, sintattici e di tipo.
  - Completamento automatico su contesto generale, `Matematica.`, `Grafica.`, `Agenti.`, colori italiani e commenti (`SC-002`).
  - Hover in italiano su parole chiave, tipi e funzioni di libreria.
  - Esecuzione file (testo, grafica, agenti, errore runtime, ciclo infinito).
  - Attivazione completa `attivaEstensione` con host VS Code fittizio (comandi, debounce diagnostico, pannello output `Calvino`, QuickPick esempi).
  - Validazione JSON di manifesto, grammatica TextMate, `language-configuration.json` e 10 snippet + audit Principi I e VI (`SC-004`).
- Tutti i 199 test preesistenti delle Tappe 1–5 restano verdi (`SC-005`).

## 3. Prova Manuale in Visual Studio Code (Opzionale)

```bash
code --extensionDevelopmentPath="$PWD/packages/vscode" esempi/cosmicomiche/spirale_logaritmica.calvino
```

1. Verificare evidenziazione sintassi e completamento dopo `Grafica.` e `Agenti.`.
2. Introdurre un errore di tipo (es. `costante x: numero = "ciao"`) e verificare la sottolineatura immediata con spiegazione e suggerimento in italiano.
3. Cliccare il pulsante `▶` (o eseguire `Calvino: Esegui file corrente` dalla palette comandi) e verificare l'output nel pannello `Calvino`.
4. Eseguire `Calvino: Apri un esempio` e scegliere un esempio *Cosmicomiche*.

## 4. Verifica Integrità Sito Legacy e Zero Dipendenze nel Nucleo

```bash
git status --short -- index.html Webviewer-1.html css js less img fonts font-awesome mail calvino.pdf calvino.zip
node -e "const p=require('./packages/nucleo/package.json'); console.log(JSON.stringify(p.dependencies || {}));"
```

**Esito atteso**: nessuna modifica ai file del sito legacy; `{}` in `packages/nucleo/package.json`.
