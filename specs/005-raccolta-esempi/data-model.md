# Modello Dati: Raccolta di Esempi Didattici e Cosmicomiche (Tappa 5)

**Funzionalità**: `005-raccolta-esempi`
**Data**: 2026-12-05

## 1. Entità del Catalogo in `@calvino/nucleo`

### `IdCategoriaEsempio`
Unione letterale chiusa delle cinque categorie ufficiali:
```text
"matematica" | "informatica" | "fisica" | "biologia" | "cosmicomiche"
```

### `LivelloEsempio`
```text
"base" | "intermedio" | "avanzato"
```

### `ModalitaEsempio`
```text
"testo" | "grafica" | "agenti"
```

### `CategoriaEsempio`
| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `id` | `IdCategoriaEsempio` | Chiave normalizzata minuscola | Univoca tra le 5 categorie |
| `etichetta` | `string` | Nome visualizzato in italiano (es. `"Matematica"`, `"Cosmicomiche"`) | Non vuoto, 100% italiano |
| `descrizione` | `string` | Breve presentazione della categoria | Non vuoto, 100% italiano |

### `RiferimentoCosmicomiche`
Presente **obbligatoriamente** sugli esempi della categoria `"cosmicomiche"`, assente nelle altre categorie.

| Campo | Tipo | Descrizione | Vincoli (Principio VI) |
| --- | --- | --- | --- |
| `racconto` | `string` | Solo titolo del racconto (es. `"La distanza della Luna"`) | Nessuna citazione testuale |
| `libro` | `string` | Solo titolo del libro/raccolta (es. `"Tutte le cosmicomiche (Le cosmicomiche)"`) | Solo riferimento bibliografico essenziale |
| `ideaScientifica` | `string` | Spiegazione interamente originale dell'idea scientifica o matematica | 100% parole nostre, nessuna parafrasi ravvicinata |

### `EsempioDidattico`
| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `id` | `string` | Identificatore breve e leggibile (es. `"fibonacci"`, `"distanza_luna"`) | `^[a-z0-9_]+$`, univoco |
| `titolo` | `string` | Titolo didattico in italiano | Non vuoto |
| `categoria` | `IdCategoriaEsempio` | Una delle 5 categorie ufficiali | Valido in `CATEGORIE_ESEMPI` |
| `livello` | `LivelloEsempio` | Difficoltà progressiva | `"base" \| "intermedio" \| "avanzato"` |
| `modalita` | `ModalitaEsempio` | Modalità principale di esecuzione | `"testo" \| "grafica" \| "agenti"` |
| `descrizione` | `string` | Sintesi didattica in italiano (1–2 frasi) | Non vuoto |
| `percorsoFile` | `string` | Percorso relativo nel repository (es. `"esempi/matematica/fibonacci.calvino"`) | Corrisponde al file reale su disco |
| `sorgente` | `string` | Codice sorgente Calvino completo e commentato in italiano | Identico byte-per-byte a `percorsoFile` |
| `riferimento` | `RiferimentoCosmicomiche` (opzionale) | Riferimento essenziale per la categoria `cosmicomiche` | Obbligatorio se e solo se `categoria === "cosmicomiche"` |

## 2. Composizione della Raccolta (18 Esempi)

| Categoria | ID | Titolo | Livello | Modalità |
| --- | --- | --- | --- | --- |
| `matematica` | `fibonacci` | Sequenza di Fibonacci e sezione aurea | `base` | `testo` |
| `matematica` | `crivello_primi` | Crivello di Eratostene | `intermedio` | `testo` |
| `matematica` | `pi_montecarlo` | Stima di pi greco con Monte Carlo | `intermedio` | `grafica` |
| `matematica` | `curva_koch` | Fiocco di neve di Koch | `avanzato` | `grafica` |
| `informatica` | `ricerca_binaria` | Ricerca binaria in lista ordinata | `base` | `testo` |
| `informatica` | `ordinamento_fusione` | Ordinamento per fusione | `intermedio` | `testo` |
| `informatica` | `gioco_della_vita` | Automa cellulare: Gioco della Vita | `avanzato` | `agenti` |
| `fisica` | `moto_parabolico` | Traiettoria parabolica con gravità | `base` | `grafica` |
| `fisica` | `pendolo_armonico` | Oscillazione del pendolo semplice | `intermedio` | `grafica` |
| `fisica` | `moto_browniano` | Moto browniano e diffusione termica | `intermedio` | `agenti` |
| `biologia` | `crescita_logistica` | Crescita logistica di una popolazione | `base` | `testo` |
| `biologia` | `formiche_feromoni` | Scie di feromoni e ricerca cooperativa | `intermedio` | `agenti` |
| `biologia` | `ecosistema_lupi_pecore` | Ecosistema lupi, pecore ed erba | `avanzato` | `agenti` |
| `cosmicomiche` | `tutto_in_un_punto` | Espansione radiale da un punto iniziale | `base` | `agenti` |
| `cosmicomiche` | `distanza_luna` | Attrazione mareale e orbita lunare | `intermedio` | `grafica` |
| `cosmicomiche` | `spirale_logaritmica` | Geometria della spirale logaritmica | `intermedio` | `grafica` |
| `cosmicomiche` | `mitosi_cellulare` | Divisione cellulare e raddoppio esponenziale | `intermedio` | `agenti` |
| `cosmicomiche` | `accrescimento_cristalli` | Ordine geometrico e accrescimento cristallino | `avanzato` | `agenti` |

## 3. Estensioni di Stato nelle Console

### CLI (`packages/cli/src/comandi.ts`)
- `FileCaricato`: aggiunge campo opzionale `readonly daCatalogo?: boolean`.
  - Se `daCatalogo === true` e l'utente esegue `/esegui` senza argomento, il sistema riesegue direttamente `stato.fileCaricato.sorgente` senza leggere da disco.

### Console Web (`packages/web/src/tipi.ts`)
- Nuova variante di `VoceTrascrizione`:
  ```text
  {
    readonly tipo: "catalogoEsempi";
    readonly categoriaFiltro: IdCategoriaEsempio | null;
    readonly esempi: readonly EsempioDidattico[];
  }
  ```
- Transizione di stato su `/esempio <id>`:
  1. Validazione dell'identificatore (se invalido → emette `erroreTesto` con suggerimento, nessuna modifica a `sessione`, `fileAttivo`, `programmaSalvabile`).
  2. Se valido → emette la scheda descrittiva (`sistema`), esegue `sessione.eseguiFile(esempio.sorgente, { origine: `${esempio.id}.calvino`, ... })` (che azzera lo stato precedente e chiude eventuali tele/mondi precedenti), aggiorna `fileAttivo` e `programmaSalvabile`.
