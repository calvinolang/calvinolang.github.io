# Contratti di Interfaccia: Plugin per Visual Studio Code (Tappa 6)

**Funzionalità**: `006-plugin-vscode`
**Data**: 2026-12-05

## 1. Manifesto dell'Estensione (`packages/vscode/package.json`)

- **Identificativo**: `name: "calvino-vscode"`, `displayName: "Calvino — Linguaggio di programmazione in italiano"`
- **Motore**: `engines.vscode: "^1.85.0"`
- **Entrypoint**: `main: "./dist/estensione.cjs"`
- **Contributi (`contributes`)**:
  - **`languages`**: `{ id: "calvino", aliases: ["Calvino", "calvino"], extensions: [".calvino"], configuration: "./language-configuration.json" }`
  - **`grammars`**: `{ language: "calvino", scopeName: "source.calvino", path: "./syntaxes/calvino.tmLanguage.json" }`
  - **`snippets`**: `{ language: "calvino", path: "./snippets/calvino.json" }`
  - **`commands`** (tutti in italiano, categoria `"Calvino"`):
    1. `calvino.eseguiFile` — `"Esegui file corrente"` (icona `$(play)`)
    2. `calvino.verificaFile` — `"Verifica file corrente"` (icona `$(check)`)
    3. `calvino.apriEsempio` — `"Apri un esempio"` (icona `$(book)`)
  - **`menus.editor/title`**: espone `calvino.eseguiFile` nel gruppo `navigation` quando `resourceLangId == calvino`.

## 2. Contratti dei Servizi Puri (`packages/vscode/src/`)

### Diagnostica (`diagnostica.ts`)
```ts
export function analizzaDocumentoCalvino(
  sorgente: string,
  origine?: string,
): readonly SegnalazioneEditor[];
```
- Usa esclusivamente `verifica(sorgente, origine)` da `@calvino/nucleo`.
- Converte coordinate 1-based del nucleo in 0-based sicure (sempre dentro i limiti delle righe del documento).
- Compone il messaggio con `Cosa è successo: <messaggio>\nSuggerimento: <suggerimento>`.

### Completamento (`completamento.ts`)
```ts
export function calcolaCompletamenti(
  testo: string,
  rigaZeroBased: number,
  colonnaZeroBased: number,
): readonly VoceAssistenza[];
```
- Restituisce `[]` se il cursore è in un commento (`//` o `/* ... */`).
- Dopo `Matematica.` → restituisce tutti i 16 membri di `Matematica`.
- Dopo `Grafica.` → restituisce tutti i 39 membri di `Grafica`.
- Dopo `Agenti.` → restituisce tutti i 26 membri di `Agenti`.
- In posizione colore stringa (`Grafica.sfondo("`, `Grafica.riempimento("`, `Grafica.contorno("`, `.impostaColore("`) → suggerisce `COLORI_ITALIANI`.
- Altrimenti → suggerisce parole chiave, tipi, funzioni globali e librerie (`Matematica`, `Grafica`, `Agenti`).

### Guida al Passaggio del Mouse (`hover.ts`)
```ts
export function calcolaHover(
  testo: string,
  rigaZeroBased: number,
  colonnaZeroBased: number,
): SchedaHover | null;
```
- Riconosce identificatori qualificati (`Libreria.membro`) e singoli (parole chiave, tipi, funzioni globali, librerie).
- Restituisce `null` dentro commenti/stringhe o su identificatori utente non documentati.

### Esecutore (`esecutore.ts`)
```ts
export function eseguiDocumentoCalvino(
  sorgente: string,
  origine?: string,
  maxPassiEsecuzione?: number,
): RisultatoEsecuzioneEditor;
```
- Usa esclusivamente `esegui(...)`, `creaDriverGraficoRegistratore()`, `creaDriverAgentiRegistratore()`, `formattaValore(...)` e `formattaDiagnosticaTesto(...)` da `@calvino/nucleo`.
- Aggiunge la nota italiana per la console web se `haCreatoTela()` o `haCreatoMondo()`.

### Catalogo Esempi (`esempi.ts`)
```ts
export function creaVociQuickPickEsempi(): readonly VoceQuickPickEsempio[];
```
- Deriva integralmente da `CATALOGO_ESEMPI` e `CATEGORIE_ESEMPI` di `@calvino/nucleo`.

## 3. Comportamento dei Comandi nell'Adattatore VS Code (`estensione.ts`)

- `calvino.eseguiFile`: verifica che l'editor attivo sia un documento `calvino` (altrimenti mostra avviso informativo in italiano); esegue il testo corrente in memoria (funziona anche per file non ancora salvati), pulisce e mostra il pannello output `Calvino` con titolo, output/errori e stato finale.
- `calvino.verificaFile`: verifica che l'editor attivo sia `calvino`, aggiorna subito la collezione diagnostica e mostra un messaggio di stato in italiano (0 errori o numero esatto di errori rilevati).
- `calvino.apriEsempio`: apre il QuickPick in italiano con tutti i 18 esempi (raggruppati con categoria, livello, modalità e nota scientifica per *Cosmicomiche*); alla selezione apre un nuovo documento senza titolo con `language: "calvino"` e `content: esempio.sorgente`.
