# Modello Dati: Nucleo del Linguaggio Calvino e CLI

**Specifica**: [spec.md](spec.md)
**Data**: 2026-11-29

Questo documento definisce le entità concettuali, le strutture dati, le relazioni, le regole di
validazione e le transizioni di stato del nucleo `@calvino/nucleo` e della sessione CLI
`@calvino/cli`.

---

## 1. Posizione nel sorgente e Token

### `Posizione` e `IntervalloSorgente`

Tracciano con precisione la collocazione di ogni token, nodo AST ed errore.

| Campo | Tipo | Vincoli / Descrizione |
|---|---|---|
| `riga` | `number` | Intero `>= 1` (base 1, come mostrato all'utente) |
| `colonna` | `number` | Intero `>= 1` (base 1, in unità di caratteri visibili sulla riga) |
| `offset` | `number` | Intero `>= 0` (indice carattere nel testo sorgente) |
| `lunghezza` | `number` | Intero `>= 1` (estensione del token o espressione, usata per evidenziare `^^^`) |
| `origine` | `string` | Nome del file (es. `"saluto.calvino"`) oppure `"console"` |

### `Token`

Unità lessicale prodotta dall'analizzatore lessicale.

| Campo | Tipo | Descrizione |
|---|---|---|
| `tipo` | `TipoToken` | Categoria lessicale (parola chiave, identificatore, letterale, operatore, punteggiatura, frammento template, fine file) |
| `lessema` | `string` | Testo esatto estratto dal sorgente |
| `valore` | `number \| string \| boolean \| null \| undefined` | Valore decodificato per letterali numerici, testuali, booleani e `nullo` |
| `intervallo` | `IntervalloSorgente` | Posizione esatta nel sorgente |

**Regole di validazione lessicale**:
- Gli identificatori supportano lettere Unicode (incluse le accentate italiane `àèéìòùÀÈÉÌÒÙ`), `_`
  come primo carattere e cifre nei caratteri successivi.
- Le parole chiave riservate OOP escluse (`class`, `classe`, `extends`, `estende`, `implements`,
  `implementa`, `this`, `questo`, `new`, `nuovo`, `super`) vengono riconosciute con un `TipoToken`
  dedicato (`ParolaVietataOOP`) per produrre errori didattici immediati.
- `===` e `!==` vengono riconosciuti con un token dedicato (`UguaglianzaStrettaJS`) per emettere
  l'errore didattico che suggerisce `==` e `!=`.
- `&&`, `||` e `!` (non seguito da `=`) vengono riconosciuti con un token dedicato
  (`OperatoreLogicoJS`) per emettere l'errore didattico che suggerisce le parole chiave italiane
  `e`, `o` e `non`.
- Stringhe non chiuse e commenti `/*` non chiusi producono una `Diagnostica` con posizione sul
  delimitatore di apertura.

---

## 2. Albero Sintattico Astratto (AST)

Ogni nodo AST possiede un campo `tipoNodo` (discriminatore) e `intervallo: IntervalloSorgente`.

### `Programma`
- `origine: string`
- `istruzioni: NodoIstruzione[]`

### Dichiarazioni e Istruzioni (`NodoIstruzione`)

| Nodo | Campi principali | Note / Regole |
|---|---|---|
| `DichiarazioneVariabile` | `mutabile: boolean` (`costante` vs `variabile`), `nome`, `tipoAnnotato?`, `inizializzatore?` | Se `mutabile == false` (`costante`), `inizializzatore` è obbligatorio |
| `DichiarazioneFunzione` | `nome`, `parametri: Parametro[]`, `tipoRitorno?`, `corpo: Blocco` | Supporta ricorsione e funzioni annidate |
| `DichiarazioneTipo` | `nome`, `definizione: NodoTipo` | Alias di tipo (`tipo Punto = { x: numero, y: numero }`) |
| `Blocco` | `istruzioni: NodoIstruzione[]` | Introduce un nuovo ambito lessicale |
| `IstruzioneEspressione` | `espressione: NodoEspressione` | Espressione valutata come istruzione |
| `IstruzioneSe` | `condizione`, `ramoVero: Blocco`, `ramoFalso?: Blocco \| IstruzioneSe` | Copre `se`, `altrimenti se`, `altrimenti` |
| `IstruzioneScegli` | `discriminante`, `casi: { valore: NodoEspressione; istruzioni: NodoIstruzione[] }[]`, `predefinito?: NodoIstruzione[]` | Selezione multipla `scegli` / `caso` / `predefinito` |
| `IstruzioneMentre` | `condizione`, `corpo: Blocco` | Ciclo `mentre` |
| `IstruzionePerClassico` | `inizializzazione?`, `condizione?`, `aggiornamento?`, `corpo: Blocco` | Ciclo `per (init; cond; agg)` |
| `IstruzionePerIterazione` | `modalita: "di" \| "in"`, `mutabile: boolean`, `nomeVariabile`, `collezione`, `corpo: Blocco` | Cicli `per (costante x di lista)` e `per (costante k in oggetto)` |
| `IstruzioneRitorna` | `valore?: NodoEspressione` | Valida solo dentro una funzione |
| `IstruzioneInterrompi` | — | Valida solo dentro un ciclo o `scegli` |
| `IstruzioneContinua` | — | Valida solo dentro un ciclo |
| `IstruzioneProva` | `bloccoProva: Blocco`, `nomeErrore?`, `bloccoCattura?: Blocco`, `bloccoInfine?: Blocco` | Richiede almeno `cattura` o `infine` |
| `IstruzioneLancia` | `espressione: NodoEspressione` | Lancia un errore catturabile da `cattura` |

### Espressioni (`NodoEspressione`)

| Nodo | Campi principali |
|---|---|
| `Letterale` | `valore: number \| string \| boolean \| null`, `tipoLetterale` |
| `TestoInterpolato` | `parti: (string \| NodoEspressione)[]` |
| `Identificatore` | `nome: string` |
| `ListaLetterale` | `elementi: NodoEspressione[]` |
| `OggettoLetterale` | `proprieta: { chiave: string; valore: NodoEspressione; intervallo }[]` |
| `FunzioneEspressione` | `parametri: Parametro[]`, `tipoRitorno?`, `corpo: Blocco \| NodoEspressione`, `stile: "funzione" \| "freccia"` |
| `EspressioneUnaria` | `operatore: "-" \| "+" \| "non" \| "tipoDi"`, `operando` |
| `EspressioneBinaria` | `operatore: "+" \| "-" \| "*" \| "/" \| "%" \| "**" \| "==" \| "!=" \| "<" \| "<=" \| ">" \| ">=" \| "e" \| "o"`, `sinistra`, `destra` |
| `EspressioneTernaria` | `condizione`, `seVero`, `seFalso` |
| `Assegnazione` | `bersaglio: Identificatore \| AccessoProprieta \| AccessoIndice`, `operatore: "=" \| "+=" \| "-=" \| "*=" \| "/="`, `valore` |
| `Chiamata` | `chiamato: NodoEspressione`, `argomenti: NodoEspressione[]` |
| `AccessoProprieta` | `oggetto: NodoEspressione`, `proprieta: string` |
| `AccessoIndice` | `oggetto: NodoEspressione`, `indice: NodoEspressione` |

### Annotazioni di Tipo (`NodoTipo`)

- `TipoPrimitivo`: `"numero" | "testo" | "booleano" | "vuoto" | "nullo" | "qualsiasi"`
- `TipoRiferimento`: nome di un alias definito con `tipo`
- `TipoLista`: `elemento: NodoTipo` (sia `Lista<T>` sia `T[]`)
- `TipoOggetto`: `campi: { nome: string; tipo: NodoTipo; opzionale?: boolean }[]`
- `TipoFunzione`: `parametri: { nome?: string; tipo: NodoTipo }[]`, `ritorno: NodoTipo`
- `TipoUnione`: `membri: NodoTipo[]` (`A | B`)

---

## 3. Sistema di Tipi Statici (`TipoCalvino`)

Rappresentazione risolta usata dal controllore semantico (`tipi`):

- **Regole di compatibilità**:
  - `qualsiasi` è compatibile in ingresso e uscita con qualsiasi altro tipo (tipizzazione graduale
    per principianti).
  - I tipi primitivi richiedono corrispondenza esatta (`numero` ≠ `testo` ≠ `booleano`).
  - Una `Lista<T>` è compatibile con `Lista<U>` se `T` è compatibile con `U`; una lista vuota `[]`
    senza annotazione viene inferita come `Lista<qualsiasi>` (o adotta il tipo atteso dal contesto).
  - Gli oggetti usano compatibilità strutturale (l'oggetto fornito deve avere almeno tutti i campi
    richiesti dal tipo atteso con tipi compatibili).
  - Le unioni `A | B` accettano valori compatibili con almeno un membro della unione.
  - Le funzioni confrontano il numero di parametri richiesti, la compatibilità dei parametri e del
    tipo di ritorno.
  - **Inferenza vincolante**: una `variabile` dichiarata senza annotazione esplicita (es.
    `variabile x = 10`) fissa il proprio tipo al tipo inferito dall'inizializzatore (`numero`); le
    riassegnazioni successive con tipi incompatibili (`x = "ciao"`) generano un errore di tipo. Per
    accettare più tipi occorre un'annotazione esplicita (`numero | testo` o `qualsiasi`).
  - Gli operatori aritmetici (`-`, `*`, `/`, `%`, `**`) richiedono `numero`; `+` accetta
    esclusivamente `(numero, numero)` oppure `(testo, testo)` (`testo + numero` genera errore di
    tipo con suggerimento di usare `` `${n}` ``, `inTesto(n)` o `stampa("...", n)` — FR-005).
  - Gli operatori logici `e`, `o` e `non` richiedono operandi di tipo `booleano` (con valutazione a
    cortocircuito per `e` e `o`).
  - Le condizioni di `se`, `mentre`, `per` e ternario `? :` richiedono `booleano` (evitando
    comportamenti "truthy/falsy" opachi di JavaScript, in accordo con il Principio IV).

---

## 4. Valori a Tempo di Esecuzione (`ValoreCalvino`)

| Tipo Runtime | Rappresentazione | Formattazione in italiano (`stampa` / console) |
|---|---|---|
| `numero` | `number` (finito; `NaN` e `±Infinity` intercettati come errori di esecuzione) | `"42"`, `"3.14"` |
| `testo` | `string` | In `stampa`: contenuto grezzo (`ciao`); come risultato REPL: tra virgolette (`"ciao"`) |
| `booleano` | `boolean` | `"vero"` o `"falso"` |
| `nullo` | `null` | `"nullo"` |
| `vuoto` | sentinella interna (non stampata in REPL) | Non emessa come risultato REPL; se stampata esplicitamente: `"vuoto"` |
| `lista` | array di `ValoreCalvino` | `"[1, 2, 3]"` |
| `oggetto` | mappa ordinata `chiave -> ValoreCalvino` | `"{ nome: \"Ada\", eta: 20 }"` |
| `funzione` | chiusura Calvino (`parametri`, `corpo`, `ambienteChiusura`, `nome?`) o funzione nativa | `"<funzione quadrato>"` o `"<funzione anonima>"` |

**Invarianti a tempo di esecuzione**:
- Divisione o modulo per zero → `Diagnostica` (`Errore di esecuzione`) con suggerimento di
  verificare che il divisore sia diverso da `0`.
- Accesso a indice fuori intervallo (`i < 0`, `i >= lunghezza` o non intero) su lista o testo →
  `Diagnostica` (`Errore di esecuzione`) che indica indice richiesto e intervallo valido `0..N-1`.
- Accesso a proprietà inesistente su oggetto semplice → `Diagnostica` (`Errore di esecuzione`) con
  suggerimento della chiave più simile presente nell'oggetto.
- **Non mutazione su trasformazioni di liste**: `.inverti()`, `.ordina(confronto?)`, `.mappa()`,
  `.filtra()` e `.fetta()` restituiscono sempre una nuova lista lasciando invariata l'originale; le
  modifiche sul posto sono riservate a `.aggiungi()`, `.rimuoviUltimo()` e `lista[i] = ...`.
- Profondità di chiamata > `maxProfonditaRicorsione` (default `500`) o passi di esecuzione >
  `maxPassiEsecuzione` (opzionale, configurabile dall'ospite) → `Diagnostica` (`Errore di
  esecuzione`) con spiegazione di probabile ricorsione o ciclo infinito.

---

## 5. Diagnostica e Risultato di Esecuzione

### `Diagnostica`

| Campo | Tipo | Obbligatorio | Regola di validazione |
|---|---|---|---|
| `codice` | `string` | Sì | Identificatore stabile (es. `LES001`, `SIN002`, `TIP004`, `ESE001`, `OOP001`) |
| `categoria` | `"Errore lessicale" \| "Errore di sintassi" \| "Errore di tipo" \| "Errore di esecuzione"` | Sì | Sempre in italiano |
| `origine` | `string` | Sì | Nome file o `"console"` |
| `riga` | `number` | Sì | Intero `>= 1` |
| `colonna` | `number` | Sì | Intero `>= 1` |
| `lunghezza` | `number` | Sì | Intero `>= 1` |
| `rigaCodice` | `string` | Sì | Riga estratta dal sorgente originale |
| `messaggio` | `string` | Sì | Spiegazione chiara in italiano semplice (zero gergo inglese non tradotto) |
| `suggerimento` | `string` | Sì | Indicazione pratica su come correggere |

### `RisultatoEsecuzione`

| Campo | Tipo | Descrizione |
|---|---|---|
| `successo` | `boolean` | `true` se non si sono verificati errori |
| `haValore` | `boolean` | `true` se l'ultima istruzione era un'espressione con valore diverso da `vuoto` |
| `valore` | `ValoreCalvino \| undefined` | Valore dell'ultima espressione (se `haValore == true`) |
| `stampe` | `string[]` | Tutte le righe prodotte da `stampa(...)` durante l'esecuzione |
| `errori` | `Diagnostica[]` | Elenco errori (vuoto se `successo == true`) |

---

## 6. Ciclo di Vita della `SessioneCalvino` (Macchina a Stati)

La sessione interattiva mantiene in memoria:
- `ambienteTipi`: mappa di simboli dichiarati (`nome -> { tipo, mutabile }`) e alias `tipo`;
- `ambienteValori`: mappa dei valori correnti delle costanti, variabili e funzioni di primo livello;
- `fileCaricato`: `{ percorso: string; sorgente: string; numeroRighe: number } | null` (gestito dal
  coordinatore della console CLI/Web, mentre il nucleo riceve solo `origine` e `sorgente`).

```text
[Sessione Nuova]
   │
   ├── valuta(input valido) ──────► [Stato Aggiornato] (nuove variabili/funzioni confermate)
   │
   ├── valuta(input con errore) ──► [Rollback Atomico] (stato precedente intatto, errori restituiti)
   │
   ├── /carica <file> (valido) ───► [File Attivo Memorizzato] (verifica sintassi/tipi; non altera variabili in memoria)
   │
   ├── /esegui [file] (valido) ───► [Stato Sostituito] (rilegge da disco, esegue su ambiente pulito e aggiorna la sessione)
   │
   ├── /esegui [file] (errore) ───► [Rollback Atomico] (stato precedente intatto, errori mostrati)
   │
   ├── /azzera ───────────────────► [Sessione Nuova] (variabili, funzioni e file attivo azzerati)
   │
   └── /esci o Ctrl+D ────────────► [Terminata]
```
