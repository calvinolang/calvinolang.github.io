# Contratto Interfaccia CLI e Console Interattiva: `@calvino/cli`

**Pacchetto**: `@calvino/cli` (`packages/cli`)
**Comando eseguibile**: `calvino`
**Specifica**: [../spec.md](../spec.md)

---

## 1. Invocazioni da Riga di Comando

| Comando | Comportamento | Codice di uscita |
|---|---|---|
| `calvino` | Avvia la console interattiva | `0` su uscita ordinata (`/esci` o `Ctrl+D`) |
| `calvino <percorso>` | Legge, verifica ed esegue il file `.calvino` indicato | `0` se valido ed eseguito; `1` su errore di lettura, sintassi, tipo o esecuzione |
| `calvino --aiuto` / `calvino -h` | Stampa la guida rapida in italiano su `stdout` | `0` |
| `calvino --versione` / `calvino -v` | Stampa nome e versione di Calvino in italiano su `stdout` | `0` |
| `calvino --opzione-ignota` o argomenti in eccesso | Stampa errore in italiano su `stderr` con suggerimento di usare `calvino --aiuto` | `2` |

---

## 2. Aspetto Visivo e Interazione della Console Interattiva

La console riprende l'estetica pulita e moderna di strumenti come `agy` e `claude-cli`:

### Intestazione iniziale
```text
╭─────────────────────────────────────────────────╮
│  Calvino 2.0  ·  Console interattiva            │
│  Digita codice Calvino, /aiuto o /esci          │
╰─────────────────────────────────────────────────╯
```

### Prompt e output
- **Prompt principale**: `calvino ❯ ` (colorato in ciano/blu se i colori sono attivi).
- **Prompt di continuazione multiriga**: `      ··· ` (attenuato), attivato automaticamente quando
  `eInputIncompleto(buffer)` restituisce `true`.
- **Output di `stampa(...)`**: stampato direttamente riga per riga su `stdout`.
- **Valore di un'espressione** (`haValore == true`): stampato con prefisso visivo sobrio
  (es. `↳ 42` in verde/ciano). Le istruzioni `vuoto` (es. `costante x = 10` o `stampa("ciao")`) non
  emettono alcuna riga `↳`.
- **Pannello di errore** (su `stderr`):
  ```text
  ✖ Errore di tipo in saluto.calvino (riga 3, colonna 14)
    3 │ costante x: numero = "ciao"
      │                    ^^^^^^
    Cosa è successo: Non posso assegnare un valore di tipo 'testo' a una costante di tipo 'numero'.
    Suggerimento: Usa un numero (es. 42) oppure cambia il tipo in 'testo'.
  ```
- **Colori e accessibilità**:
  - Colori attivi solo quando lo stream è un TTY e `process.env.NO_COLOR` non è impostato;
  - In modalità senza colori (pipe, redirezione file, `NO_COLOR=1`, test), nessuna sequenza di
    escape viene emessa.
- **Scorciatoie tastiera**:
  - Frecce `↑` / `↓`: navigazione nella cronologia della sessione;
  - `Ctrl+C`: annulla la riga o il blocco multiriga in corso e torna al prompt principale (senza
    terminare la console);
  - `Ctrl+D`: chiude ordinatamente la console come `/esci`.

---

## 3. Protocollo dei Comandi `/`

I comandi della console iniziano sempre con `/` sulla prima riga di input (dopo eventuali spazi):

| Comando | Argomenti | Comportamento |
|---|---|---|
| `/aiuto` | Nessuno | Mostra l'elenco di tutti i comandi `/` e brevi esempi di uso in italiano |
| `/carica <percorso>` | Percorso file obbligatorio | Legge il file dal disco e chiama la funzione isolata `verifica(sorgente, percorso)` (indipendente dallo stato corrente della sessione). Se valido, imposta il file come file attivo in `StatoConsole` mostrando percorso e numero di righe; se manca `<percorso>`, il file non esiste o presenta errori di analisi, mostra la diagnostica formattata lasciando intatti stato della sessione ed eventuale file attivo precedente |
| `/esegui [percorso]` | Percorso opzionale | Se `<percorso>` è presente, aggiorna il file attivo; rilegge sempre dal disco il file attivo (o quello indicato) ed esegue `sessione.eseguiFile(...)` azzerando lo stato precedente prima di popolare la sessione con le nuove definizioni (in caso di errore mantiene intatto lo stato precedente). Se nessun file è stato caricato, informa l'utente e suggerisce `/carica <file>` o `/esegui <file>` |
| `/pulisci` | Nessuno | Pulisce lo schermo del terminale (se TTY) mantenendo intatte tutte le variabili, funzioni e il file caricato |
| `/azzera` | Nessuno | Invoca `sessione.azzera()`, dimentica il file attivo e conferma in italiano che la sessione è stata azzerata |
| `/esci` | Nessuno | Stampa un breve saluto in italiano (es. `A presto!`) e chiude la sessione con codice `0` |

### Comandi `/` sconosciuti
- Se l'utente digita un comando `/` non riconosciuto (es. `/aiut`), la console usa
  `suggerisciSimile` sull'elenco dei comandi noti e risponde:
  `Comando '/aiut' non riconosciuto. Forse intendevi '/aiuto'? Digita /aiuto per l'elenco completo.`

---

## 4. Contratto di Iniezione I/O per Testabilità

La CLI espone una funzione interna/testabile `avviaConsole(opzioni)` e `eseguiCli(argv, io)` che
accettano flussi astratti (`input`, `output`, `errorOutput`, `colori`, `leggiFile`), permettendo ai
test Vitest di simulare l'intera interazione da tastiera e verificare esattamente ogni riga di
output, errore e codice di uscita.
