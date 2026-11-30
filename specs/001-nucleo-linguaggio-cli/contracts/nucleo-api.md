# Contratto API Pubblica: `@calvino/nucleo`

**Pacchetto**: `@calvino/nucleo` (`packages/nucleo`)
**Specifica**: [../spec.md](../spec.md)
**Modello dati**: [../data-model.md](../data-model.md)

Questo contratto definisce l'interfaccia pubblica stabile esposta dal nucleo dell'interprete
Calvino, progettata per essere consumata senza modifiche da:
- `@calvino/cli` (Tappa 1, Node.js LTS);
- `@calvino/web` (Tappa 2, browser);
- `@calvino/vscode` (Tappa 6, estensione Visual Studio Code).

---

## Garanzie di Portabilità (Vincolo Browser-Safe)

1. Zero dipendenze runtime esterne (`"dependencies": {}`).
2. Nessuna importazione di moduli `node:*` né accesso a globali Node-only (`process`, `Buffer`,
   `fs`, `readline`).
3. Nessun codice di colorazione del terminale nelle stringhe prodotte dal nucleo.
4. Tutto l'I/O verso l'esterno passa esclusivamente attraverso le opzioni di invocazione
   (`OpzioniEsecuzione`).

---

## Tipi Esportati

```ts
export type CategoriaErrore =
  | "Errore lessicale"
  | "Errore di sintassi"
  | "Errore di tipo"
  | "Errore di esecuzione";
// Mappatura prefissi codice: LES* -> "Errore lessicale", SIN*/OOP* -> "Errore di sintassi",
// TIP* (inclusi errori semantici di dichiarazione/mutabilità/contesto) -> "Errore di tipo",
// ESE* -> "Errore di esecuzione".

export interface Diagnostica {
  readonly codice: string;
  readonly categoria: CategoriaErrore;
  readonly origine: string;
  readonly riga: number;       // base 1
  readonly colonna: number;    // base 1
  readonly lunghezza: number;  // >= 1
  readonly rigaCodice: string;
  readonly messaggio: string;
  readonly suggerimento: string;
}

export interface OpzioniEsecuzione {
  /** Nome logico dell'origine mostrato negli errori (default: "programma.calvino" o "console") */
  origine?: string;
  /** Callback chiamata ad ogni invocazione di stampa(...) in tempo reale */
  suStampa?: (riga: string) => void;
  /** Profondità massima dello stack di chiamate ricorsive (default: 500) */
  maxProfonditaRicorsione?: number;
  /** Limite di passi di esecuzione contro cicli infiniti (default: 1_000_000; Infinity per disabilitare) */
  maxPassiEsecuzione?: number;
}

export interface RisultatoVerifica {
  readonly valido: boolean;
  readonly errori: readonly Diagnostica[];
}

export interface RisultatoEsecuzione {
  readonly successo: boolean;
  readonly haValore: boolean;
  readonly valore?: ValoreCalvino;
  readonly stampe: readonly string[];
  readonly errori: readonly Diagnostica[];
}

export interface SessioneCalvino {
  /** Valuta una riga o blocco nello stato corrente con rollback atomico in caso di errore */
  valuta(sorgente: string, opzioni?: OpzioniEsecuzione): RisultatoEsecuzione;
  /** Esegue un file completo su ambiente pulito e sostituisce la sessione solo in caso di successo (usato da /esegui) */
  eseguiFile(sorgente: string, opzioni?: OpzioniEsecuzione): RisultatoEsecuzione;
  /** Verifica un sorgente rispetto allo stato corrente senza eseguirlo né mutare la sessione */
  verifica(sorgente: string, origine?: string): RisultatoVerifica;
  /** Ripristina uno stato completamente pulito (variabili, costanti, tipi, funzioni) */
  azzera(): void;
  /** Elenca i nomi attualmente definiti dall'utente nella sessione (utile per autocompletamento futuro) */
  elencoSimboliUtente(): readonly string[];
}
```

---

## Funzioni Pubbliche Esportate

### `esegui(sorgente: string, opzioni?: OpzioniEsecuzione): RisultatoEsecuzione`
- Esegue un programma Calvino completo in un ambiente isolato (nuovo ad ogni chiamata).
- Pipeline: `lessico` → `sintassi` → `tipi` → `esecutore`.
- Se una fase di analisi (lessicale, sintattica o tipi) produce errori, l'esecuzione non viene
  avviata e `successo` è `false`.
- Ogni chiamata a `stampa(...)` aggiunge la riga formattata a `stampe` e, se `opzioni.suStampa` è
  presente, la invoca immediatamente.

### `verifica(sorgente: string, origine?: string): RisultatoVerifica`
- Esegue esclusivamente `lessico` → `sintassi` → `tipi` senza eseguire codice.
- Pensata per `/carica`, validazione preventiva e futura integrazione con il plugin VS Code
  (diagnostiche in tempo reale nell'editor).

### `creaSessione(opzioniPredefinite?: OpzioniEsecuzione): SessioneCalvino`
- Crea una sessione interattiva persistente.
- Garantisce rollback atomico: se `valuta(...)` o `eseguiFile(...)` falliscono in qualsiasi fase,
  tutte le costanti, variabili, alias `tipo` e funzioni definite prima della chiamata restano
  inalterate.
- `eseguiFile(...)` valuta il sorgente in un ambiente pulito e, se l'esecuzione ha successo,
  sostituisce lo stato della sessione con le nuove definizioni di primo livello (evitando errori di
  ridichiarazione delle `costante` quando l'utente modifica e riesegue un file con `/esegui`).
- Imposta `haValore = false` quando l'ultima istruzione è una dichiarazione, un costrutto di
  controllo o un'espressione di tipo `vuoto` (es. `stampa(...)`).

### `eInputIncompleto(sorgente: string): boolean`
- Usa il lexer del nucleo per stabilire se il testo inserito nella console richiede righe
  aggiuntive (parentesi `()`, `[]`, `{}` o interpolazioni `${}` non bilanciate, oppure commento
  multiriga `/*` non chiuso).
- Restituisce `false` per input completi o per errori lessicali non risolvibili aggiungendo nuove
  righe (es. stringa su singola riga non chiusa).

### `formattaValore(valore: ValoreCalvino, modalita?: "stampa" | "console"): string`
- Formatta un valore Calvino in italiano (`vero`, `falso`, `nullo`, liste, oggetti, funzioni).
- In modalità `"stampa"`, i valori di tipo `testo` sono restituiti senza virgolette; in modalità
  `"console"`, tra virgolette doppie.

### `formattaDiagnosticaTesto(diagnostica: Diagnostica): string`
- Produce una rappresentazione testuale pulita (senza codici colore) con categoria, posizione
  `(riga, colonna)`, estratto della riga sorgente con indicatore `^`, spiegazione e suggerimento.

### `suggerisciSimile(parola: string, candidati: readonly string[]): string | undefined`
- Calcola la distanza di modifica (Levenshtein) e restituisce il candidato più vicino se entro la
  soglia didattica (`<= 2` per parole di almeno 4 caratteri, `<= 1` per parole brevi). Condivisa
  tra il nucleo (identificatori/proprietà) e la CLI/Web (comandi `/`).

### `VERSIONE_CALVINO: string`
- Costante testuale con la versione corrente del nucleo (es. `"2.0.0-tappa1"`).
