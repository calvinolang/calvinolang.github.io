# Modello Dati — Tappa 4: Libreria ad Agenti in Italiano (stile NetLogo)

**Directory Specifica**: `specs/004-libreria-agenti`
**Data**: 2026-12-05
**Specifica di riferimento**: [spec.md](spec.md)

Questo documento definisce le entità pure della simulazione ad agenti in `@calvino/nucleo` e lo
stato del pannello simulazione in `@calvino/web`. I colori riutilizzano direttamente `ColoreCalvino`
da `packages/nucleo/src/grafica/tipiGrafica.ts`.

---

## 1. Costanti e Vincoli di Sicurezza (`@calvino/nucleo`)

| Costante | Valore | Ruolo |
|---|---|---|
| `DIMENSIONE_MAX_MONDO` | `100` | Larghezza e altezza massime del mondo in celle (`1..100`) |
| `DIMENSIONE_CELLA_MIN` / `MAX` | `4` / `40` | Dimensione visiva di ciascuna cella in pixel (predefinita calcolata in modo da ottenere ~`420 px` di lato, vincolata in `4..40`) |
| `MAX_AGENTI_VIVI` | `2000` | Limite massimo di agenti vivi contemporanei nel mondo |
| `PPS_MINIMO` / `PPS_MASSIMO` / `PPS_PREDEFINITO` | `1` / `60` / `15` | Velocità di simulazione in passi al secondo |
| `MAX_TRACCE_PENNA` | `20000` | Limite di sicurezza dei segmenti traccia penna memorizzati (FIFO) |

---

## 2. Entità del Mondo nel Nucleo (`packages/nucleo/src/agenti/tipiAgenti.ts`)

### `FormaAgente`
- `"freccia"` (predefinita) | `"cerchio"` | `"quadrato"` | `"triangolo"`.

### `OpzioniMondoAgenti`

| Campo | Tipo | Vincoli |
|---|---|---|
| `toroidale` | `boolean` | Predefinito `true` (avvolgimento sui bordi) |
| `dimensioneCella` | `number` | Numero finito in `4..40` |
| `sfondo` | `ColoreCalvino` | Colore predefinito delle celle (predefinito `"nero"`) |

### `DatiCella` (*Patch*)

| Campo | Tipo | Vincoli |
|---|---|---|
| `x` | `number` | Intero in `0..(larghezza - 1)` |
| `y` | `number` | Intero in `0..(altezza - 1)` |
| `colore` | `ColoreCalvino` | Colore corrente della cella |
| `proprieta` | `Map<string, ValoreCalvino>` | Proprietà personalizzate della cella |

### `DatiAgente` (*Turtle*)

| Campo | Tipo | Vincoli |
|---|---|---|
| `id` | `number` | Intero progressivo univoco `>= 1` |
| `specie` | `string` | Nome non vuoto (predefinito `"agente"`) |
| `x` | `number` | Coordinata continua in `[0, larghezza)` |
| `y` | `number` | Coordinata continua in `[0, altezza)` |
| `direzione` | `number` | Gradi normalizzati in `[0, 360)` (`0°` = destra, senso orario) |
| `colore` | `ColoreCalvino` | Colore corrente dell'agente (predefinito `"ciano"`) |
| `dimensione` | `number` | Fattore scala `> 0` (predefinito `1`) |
| `forma` | `FormaAgente` | Predefinita `"freccia"` |
| `pennaGiu` | `boolean` | Predefinita `false` |
| `vivo` | `boolean` | `true` finché non viene chiamato `.elimina()` |
| `proprieta` | `Map<string, ValoreCalvino>` | Proprietà personalizzate dell'agente |

### `TracciaPenna`

| Campo | Tipo | Descrizione |
|---|---|---|
| `x1`, `y1`, `x2`, `y2` | `number` | Estremi del segmento in coordinate mondo |
| `colore` | `ColoreCalvino` | Colore dell'agente al momento del movimento |

### `StatoMondoAgenti` (Stato interno per sessione/esecuzione)

| Campo | Tipo | Vincoli / Regole |
|---|---|---|
| `mondoCreato` | `boolean` | `false` all'avvio; `true` dopo `Agenti.creaMondo` |
| `larghezza` | `number` | `0` finché `!mondoCreato`, poi intero `1..100` |
| `altezza` | `number` | `0` finché `!mondoCreato`, poi intero `1..100` |
| `dimensioneCella` | `number` | Intero/numero in `4..40` |
| `toroidale` | `boolean` | Topologia del mondo |
| `sfondo` | `ColoreCalvino` | Colore di sfondo iniziale delle celle |
| `passo` | `number` | Contatore intero `>= 0` incrementato ad ogni passo |
| `passiAlSecondo` | `number` | Numero in `1..60` (predefinito `15`) |
| `simulazioneAttiva` | `boolean` | `true` quando `fnPasso !== null` e non in pausa |
| `fnPasso` | `CallbackRegistrato \| null` | Callback registrato da `Agenti.adOgniPasso(fn)` |
| `celle` | `DatiCella[]` | Griglia lineare di `larghezza * altezza` celle (`indice = y * larghezza + x`) |
| `agenti` | `DatiAgente[]` | Elenco agenti vivi |
| `prossimoId` | `number` | Contatore progressivo `>= 1` per `DatiAgente.id` |
| `tracce` | `TracciaPenna[]` | Segmenti penna fino a `MAX_TRACCE_PENNA` |
| `generatore` | `GeneratoreCasuale` | PRNG Mulberry32 isolato per sessione |
| `driver` | `DriverAgenti \| null` | Driver visivo (`p5.js` in web) o registratore (CLI/test) |

### `IstantaneaMondoAgenti` (Snapshot immutabile per la resa visiva)

| Campo | Tipo | Descrizione |
|---|---|---|
| `mondoCreato` | `boolean` | Indica se il mondo è attivo |
| `larghezza`, `altezza`, `dimensioneCella` | `number` | Geometria del mondo e della tela (`larghezza * dimensioneCella` × `altezza * dimensioneCella`) |
| `toroidale` | `boolean` | Topologia del mondo |
| `sfondo` | `ColoreCalvino` | Colore di base |
| `passo` | `number` | Passo corrente |
| `numeroAgenti` | `number` | Conteggio agenti vivi |
| `haPassoAutomatico` | `boolean` | `true` se è registrato `Agenti.adOgniPasso` |
| `simulazioneAttiva` | `boolean` | `true` se il ciclo automatico è in corso |
| `passiAlSecondo` | `number` | Velocità corrente |
| `celle` | `readonly { x, y, colore }[]` | Stato visivo delle celle |
| `tracce` | `readonly TracciaPenna[]` | Tracce penna correnti |
| `agenti` | `readonly { id, specie, x, y, direzione, colore, dimensione, forma }[]` | Stato visivo degli agenti vivi |

---

## 3. Stato del Pannello Simulazione in `@calvino/web`

### `StatoPannelloMondo` (aggiunto a `StatoConsoleWeb`)

| Campo | Tipo | Descrizione |
|---|---|---|
| `visibile` | `boolean` | `false` finché non viene chiamata `Agenti.creaMondo`; torna `false` su `/azzera`, `/esci` o click su `Chiudi mondo` |
| `larghezza` | `number` | Larghezza del mondo in celle |
| `altezza` | `number` | Altezza del mondo in celle |
| `passo` | `number` | Numero del passo corrente |
| `numeroAgenti` | `number` | Numero di agenti vivi |
| `haPassoAutomatico` | `boolean` | Mostra i pulsanti `Avvia`/`Pausa` e `Passo singolo` quando `true` |
| `inPausa` | `boolean` | `true` quando la simulazione è ferma/in pausa |

---

## 4. Transizioni di Stato Principali

```text
[Sessione iniziale / dopo /azzera]
  ├── mondoCreato = false, pannelloMondo.visibile = false
  └── chiamata Agenti.crea(...) -> Errore AGE001 ("Devi prima creare un mondo")

[Agenti.creaMondo(l, a, opzioni?)]
  ├── valida 1 <= l,a <= 100 interi e 4 <= dimensioneCella <= 40 (altrimenti AGE002)
  ├── mette in pausa eventuale animazione Grafica attiva
  ├── inizializza celle l*a con sfondo, agenti = [], tracce = [], passo = 0
  └── notifica driver -> pannelloMondo.visibile = true

[Agenti.adOgniPasso(fn)]
  ├── richiede mondoCreato (altrimenti AGE001)
  ├── fnPasso = fn, simulazioneAttiva = true
  └── driver avvia ciclo a passiAlSecondo

[Passo eseguito -> eseguiPassoAgenti() o Agenti.eseguiPasso() / eseguiPassi(n)]
  ├── passo += 1
  ├── esegue fnPasso con budget passi/ricorsione fresco
  ├── successo -> aggiorna driver con nuova IstantaneaMondoAgenti
  └── errore / ciclo infinito -> ferma() automatico + 1 Diagnostica in console

[Click "Passo singolo"]
  └── se in esecuzione mette in pausa, poi esegue esattamente 1 passo e ridisegna

[/azzera | /esci | /esegui nuovo file | click "Chiudi mondo"]
  └── ferma ciclo, azzera StatoMondoAgenti, distrugge istanza p5 e nasconde pannello mondo
```
