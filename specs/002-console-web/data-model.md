# Modello Dati — Tappa 2: Console Web di Calvino

**Directory Specifica**: `specs/002-console-web`
**Data**: 2026-12-05
**Specifica di riferimento**: [spec.md](spec.md)

Tutte le strutture dati del linguaggio (`Diagnostica`, `RisultatoEsecuzione`, `RisultatoVerifica`,
`SessioneCalvino`, `ValoreCalvino`) sono importate direttamente e senza modifiche da
`@calvino/nucleo`. Questo documento definisce esclusivamente il modello dati applicativo della
console web (`@calvino/web`).

---

## 1. Entità di Sessione e Stato della Console

### `StatoVitaSessione`
Ciclo di vita della sessione interattiva nella pagina del browser:
- `"attiva"`: prompt abilitato, pronto a ricevere codice Calvino e comandi `/`.
- `"terminata"`: sessione conclusa con `/esci`; prompt disattivato, messaggio `A presto!` visibile
  e azione esplicita per avviare una nuova sessione pulita.

### `FileAttivo`
Rappresenta un file `.calvino` caricato dal disco locale e già validato in isolamento tramite
`verifica(sorgente, nome)` di `@calvino/nucleo`:

| Campo | Tipo | Vincoli / Regole |
|---|---|---|
| `nome` | `string` | Nome base del file selezionato (es. `saluto.calvino`), non vuoto |
| `sorgente` | `string` | Testo UTF-8 valido del programma (`<= 1 MB`, privo di byte `0x00`) |
| `numeroRighe` | `number` | Intero `>= 0` (`0` se `sorgente.length === 0`, altrimenti righe separate da `\r?\n`) |

### `ProgrammaSalvabile`
Mantiene in modo deterministico il codice Calvino esportabile con `/salva`:

| Campo | Tipo | Descrizione |
|---|---|---|
| `baseFile` | `string \| null` | Sorgente iniziale derivato da un `/esegui` riuscito (o `null` se la sessione è iniziata da zero) |
| `frammentiSessione` | `readonly string[]` | Elenco cronologico dei blocchi Calvino valutati con successo al prompt dopo l'ultimo `/azzera` o `/esegui` |

**Regole di composizione (`componiSorgenteSalvabile(programma, fileAttivo)`)**:
1. Se `baseFile !== null`: concatena `baseFile` (senza righe finali superflue) seguito dai
   `frammentiSessione` separati da riga vuota/a-capo pulito, terminando con `\n`.
2. Altrimenti, se `frammentiSessione.length > 0`: unisce i `frammentiSessione` in ordine cronologico
   separati da `\n`, terminando con `\n`.
3. Altrimenti, se `fileAttivo !== null` (file caricato con `/carica` ma non ancora eseguito né
   seguito da codice al prompt): restituisce `fileAttivo.sorgente` (normalizzando il fine riga
   finale).
4. Altrimenti: restituisce `null` (nessun programma da salvare → `/salva` mostra avviso in italiano
   e non avvia alcun download).

**Regole di mutazione**:
- Valutazione al prompt con `risultato.successo === true`: aggiunge il blocco a `frammentiSessione`.
- Valutazione al prompt con `risultato.successo === false`: nessuna modifica (gli errori non entrano
  nel file salvato).
- Comandi `/`: mai aggiunti a `frammentiSessione`.
- `/esegui` riuscito: `baseFile = fileEseguito.sorgente`, `frammentiSessione = []`.
- `/esegui` fallito: nessuna modifica (stato e programma salvabile precedenti restano intatti).
- `/pulisci`: nessuna modifica al programma salvabile.
- `/azzera` o avvio nuova sessione dopo `/esci`: `baseFile = null`, `frammentiSessione = []`.

### `CronologiaComandi`
Mantiene le voci inviate dall'utente per navigazione con frecce `↑` / `↓`:

| Campo | Tipo | Vincoli |
|---|---|---|
| `voci` | `readonly string[]` | Massimo `200` voci (FIFO alla saturazione); evita duplicati consecutivi identici e stringhe vuote |
| `indice` | `number` | Posizione corrente (`0..voci.length`, dove `voci.length` indica la bozza corrente non ancora inviata) |
| `bozzaCorrente` | `string` | Testo digitato prima di iniziare a risalire con `↑`, ripristinato tornando giù fino in fondo |

### `StatoConsoleWeb` (Snapshot immutabile osservabile dalla vista)

| Campo | Tipo | Descrizione |
|---|---|---|
| `statoVita` | `StatoVitaSessione` | `"attiva"` o `"terminata"` |
| `inContinuazione` | `boolean` | `true` quando `bufferMultiriga.length > 0` (mostra prompt `··· `) |
| `fileAttivo` | `FileAttivo \| null` | File attualmente caricato e pronto per `/esegui` |
| `haProgrammaSalvabile` | `boolean` | Indica se `/salva` ha codice esportabile |
| `trascrizione` | `readonly VoceTrascrizione[]` | Elenco ordinato delle voci visibili nella console |

---

## 2. Modello della Trascrizione (`VoceTrascrizione`)

Ogni elemento visualizzato nel flusso cronologico della console è un'unione discriminata sicura
(nessuna stringa HTML grezza; la vista rende ogni campo testuale esclusivamente via `textContent`):

| `tipo` | Campi | Resa visiva coerente con `@calvino/cli` |
|---|---|---|
| `"intestazione"` | `versione: string`, `titolo: string`, `sottotitolo: string` | Riquadro ciano `╭──...──╮` con `Calvino <versione>  ·  Console interattiva` |
| `"input"` | `righe: readonly string[]` | Prima riga con prefisso `calvino ❯ ` (ciano grassetto), righe successive con `··· ` (attenuato) |
| `"stampa"` | `testo: string` | Output diretto di `stampa(...)` in colore testo principale |
| `"valore"` | `testoFormattato: string` | Prefisso `↳` verde seguito dal valore formattato da `formattaValore(..., "console")` in ciano |
| `"aiuto"` | `testo: string` | Elenco formattato dei comandi `/` ed esempi rapidi in italiano |
| `"sistema"` | `testo: string` | Messaggio sobrio attenuato (es. `A presto!`, `Input multiriga annullato.`, `Caricamento annullato.`) |
| `"successo"` | `testo: string` | Conferma in verde (es. `File caricato: ...`, `Programma salvato: ...`, `Sessione azzerata: ...`) |
| `"erroreTesto"` | `titolo: string`, `dettaglio?: string`, `suggerimento?: string` | Messaggio di errore operativo/comando in rosso grassetto con eventuale dettaglio e suggerimento |
| `"diagnostica"` | `diagnostica: Diagnostica` | Pannello errori completo (`✖ <categoria> in <origine> (riga R, colonna C)`, numero riga `│`, `^^^`, `Cosa è successo:`, `Suggerimento:`) |

---

## 3. Validazione File e Nomi File

### Regole di validazione in lettura (`FileLetto` / `ErroreLetturaFile`)
- **Dimensione massima**: `1_048_576` byte (`1 MB`). Oltre questa soglia → errore didattico in
  italiano (`Il file '<nome>' è troppo grande (massimo 1 MB).`).
- **Contenuto binario**: presenza del byte `0x00` oppure sequenze non decodificabili in UTF-8
  (`TextDecoder("utf-8", { fatal: true })`) → errore didattico in italiano (`Il file '<nome>' non
  sembra un file di testo UTF-8 leggibile.`).

### Regole di normalizzazione del nome in `/salva [nome]`
1. Se l'argomento è vuoto: usa `fileAttivo.nome` se presente, altrimenti `"programma.calvino"`.
2. Rimuove spazi iniziali e finali; se il nome contiene `/`, `\`, `..`, caratteri di controllo
   (`\u0000`–`\u001F`) o caratteri riservati di filesystem (`:`, `*`, `?`, `"`, `<`, `>`, `|`),
   restituisce un errore di validazione in italiano con suggerimento concreto (es. `Usa un nome
   semplice come esercizio.calvino`).
3. Se il nome risultante non contiene un punto di estensione (o termina con `.`), aggiunge
   automaticamente `.calvino` (es. `quadrato` → `quadrato.calvino`).

---

## 4. Transizioni di Stato Principali

```text
[Avvio / Nuova sessione]
  ├── statoVita = "attiva"
  ├── sessione = creaSessione()
  ├── fileAttivo = null, programmaSalvabile = vuoto
  └── trascrizione = [intestazione]

[Input codice Calvino completo (valido)]
  ├── sessione.valuta(sorgente) -> successo
  ├── trascrizione += [input, ...stampe, ?valore]
  └── programmaSalvabile.frammentiSessione += sorgente

[Input codice Calvino incompleto]
  ├── bufferMultiriga += riga
  └── inContinuazione = true (prompt `··· `)

[Input codice Calvino con errore]
  ├── sessione.valuta(sorgente) -> fallimento (rollback automatico del nucleo)
  ├── trascrizione += [input, ...eventuali stampe parziali, ...diagnostiche]
  └── stato sessione, fileAttivo e programmaSalvabile INVARIATI

[/carica (o drag-and-drop) con file valido]
  ├── verifica(sorgente, nome) -> valido (in isolamento)
  ├── fileAttivo = { nome, sorgente, numeroRighe }
  └── trascrizione += [?input, successo] (sessione e programmaSalvabile invariati)

[/esegui riuscito]
  ├── sessione.eseguiFile(sorgente, { origine: nome }) -> successo
  ├── fileAttivo = { nome, sorgente, numeroRighe }
  ├── programmaSalvabile = { baseFile: sorgente, frammentiSessione: [] }
  └── trascrizione += [input, ...stampe, ?valore]

[/pulisci / Ctrl+L]
  └── trascrizione = [] (sessione, fileAttivo, programmaSalvabile, cronologia INVARIATI)

[/azzera]
  ├── sessione.azzera()
  ├── fileAttivo = null, programmaSalvabile = vuoto, bufferMultiriga = ""
  └── trascrizione += [input, successo]

[/esci]
  ├── statoVita = "terminata", bufferMultiriga = ""
  └── trascrizione += [input, sistema("A presto!")]
       └── [Click "Nuova sessione"] -> torna a [Avvio / Nuova sessione]
```
