# Modello Dati: Plugin per Visual Studio Code (Tappa 6)

**Funzionalità**: `006-plugin-vscode`
**Data**: 2026-12-05

## 1. Entità dei Servizi Puri (`packages/vscode/src/`)

### `SegnalazioneEditor`
Proiezione 0-based pronta per l'editor di una `Diagnostica` di `@calvino/nucleo`.

| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `codice` | `string` | Codice errore del nucleo (es. `SIN001`, `TIP004`, `AGE001`) | Non vuoto |
| `categoria` | `string` | Categoria in italiano (es. `Errore di tipo`) | Non vuoto |
| `rigaInizio` | `number` | Indice riga 0-based | `>= 0` e `< numeroRigheDocumento` |
| `colonnaInizio` | `number` | Indice colonna 0-based | `>= 0` |
| `rigaFine` | `number` | Indice riga finale 0-based | `>= rigaInizio` |
| `colonnaFine` | `number` | Indice colonna finale 0-based | `>= colonnaInizio` (almeno `colonnaInizio + 1` se riga non vuota) |
| `messaggio` | `string` | Messaggio didattico completo in italiano (`Cosa è successo: ...` + `Suggerimento: ...`) | Contiene spiegazione e suggerimento |
| `sorgente` | `"Calvino"` | Identificatore della fonte diagnostica | Sempre `"Calvino"` |

### `TipoVoceAssistenza`
```text
"parolaChiave" | "tipo" | "funzioneGlobale" | "libreria" | "membro" | "costante" | "colore"
```

### `VoceAssistenza`
Elemento condiviso tra completamento automatico e schede al passaggio del mouse (hover).

| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `nome` | `string` | Nome del simbolo (es. `costante`, `cerchio`, `diffondi`) | Non vuoto |
| `spazioNomi` | `"Matematica" \| "Grafica" \| "Agenti" \| "Agente" \| "Cella"` (opzionale) | Namespace di appartenenza per i membri | Presente per membri/costanti di libreria |
| `tipo` | `TipoVoceAssistenza` | Classificazione per icona e contesto | Valore valido dell'unione |
| `firma` | `string` | Firma leggibile in italiano (es. `Grafica.cerchio(x, y, diametro)`) | Non vuoto |
| `descrizione` | `string` | Spiegazione didattica in italiano per principianti | 100% italiano |
| `inserimento` | `string` (opzionale) | Testo o snippet di inserimento rapido | Sintassi snippet VS Code valida |

### `SchedaHover`
| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `titolo` | `string` | Intestazione/firma del simbolo | Non vuoto |
| `contenutoMarkdown` | `string` | Documentazione Markdown formattata in italiano | Non vuoto, 100% italiano |

### `RisultatoEsecuzioneEditor`
| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `successo` | `boolean` | Esito esecuzione dal nucleo unico | — |
| `righeOutput` | `readonly string[]` | Righe pronte per il pannello output `Calvino` (stampe, eventuale `↳ valore`, eventuali note `Grafica`/`Agenti`) | — |
| `erroriFormattati` | `readonly string[]` | Diagnostiche formattate in italiano tramite `formattaDiagnosticaTesto` | Vuoto se `successo === true` |
| `haUsatoGrafica` | `boolean` | `true` se il programma ha creato una tela | — |
| `haUsatoAgenti` | `boolean` | `true` se il programma ha creato un mondo ad agenti | — |

### `VoceQuickPickEsempio`
| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `id` | `string` | Identificatore univoco dell'esempio da `CATALOGO_ESEMPI` | Presente in `CATALOGO_ESEMPI` |
| `label` | `string` | Etichetta principale (`<Titolo>`) | 100% italiano |
| `description` | `string` | Categoria, livello e modalità (`<Categoria> · <livello> · <modalita>`) | 100% italiano |
| `detail` | `string` | Descrizione didattica + riferimento essenziale (per `cosmicomiche`) | Conforme al Principio VI |

## 2. Transizioni di Stato Diagnostico nell'Editor

1. **Apertura documento `.calvino`** → analisi immediata tramite `verifica(...)` → pubblicazione di `SegnalazioneEditor[]` nella collezione `"calvino"`.
2. **Modifica documento `.calvino`** → pianificazione timer debounce (`250 ms`), annullando eventuale timer precedente dello stesso URI → analisi e aggiornamento segnalazioni.
3. **Salvataggio documento `.calvino`** → annullamento eventuale timer pendente → analisi immediata.
4. **Chiusura documento `.calvino`** → annullamento timer pendente → rimozione segnalazioni per quell'URI (`delete(uri)`).
