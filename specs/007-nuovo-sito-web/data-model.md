# Modello Dati: Nuovo Sito Web di Calvino (Tappa 7)

**Funzionalità**: `007-nuovo-sito-web`
**Data**: 2026-12-05

## 1. Entità Editoriali (`packages/web/src/sito/`)

### `LezioneTutorial` (`contenutiTutorial.ts`)
| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `id` | `string` | Identificatore breve (es. `"primi_passi"`, `"grafica_base"`) | `^[a-z0-9_]+$`, univoco |
| `numero` | `number` | Numero progressivo della tappa | Intero `1..8` |
| `titolo` | `string` | Titolo in italiano della lezione | Non vuoto |
| `sottotitolo` | `string` | Sintesi in una riga di cosa si impara | Non vuoto, 100% italiano |
| `spiegazione` | `string` | Breve spiegazione didattica in prosa limpida e originale | 100% italiano, conforme al Principio VI |
| `codice` | `string` | Programma Calvino completo e commentato | Verificato da `esegui(...)` con 0 errori nei test |
| `cosaOsservare` | `string` | Invito conciso su cosa notare o provare a cambiare | Non vuoto, 100% italiano |

### `VoceRiferimentoSintassi` (`contenutiSintassi.ts`)
| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `forma` | `string` | Costrutto, parola chiave o firma in italiano | Non vuoto |
| `descrizione` | `string` | Spiegazione sintetica per principianti | 100% italiano |
| `esempio` | `string` | Breve esempio d'uso in una riga | Sintassi Calvino valida |

### `SezioneSintassi` (`contenutiSintassi.ts`)
| Campo | Tipo | Descrizione | Vincoli |
| --- | --- | --- | --- |
| `id` | `"linguaggio" \| "tipi" \| "matematica" \| "grafica" \| "agenti"` | Identificatore scheda tab | Uno dei 5 valori fissi |
| `etichetta` | `string` | Etichetta italiana del tab | Non vuoto |
| `introduzione` | `string` | Breve nota introduttiva in stile limpido | 100% italiano |
| `voci` | `readonly VoceRiferimentoSintassi[]` | Righe della tabella di riferimento | Non vuoto |

### `FiltroGalleria` (`montaSito.ts`)
```text
"tutti" | IdCategoriaEsempio
```
Dove `IdCategoriaEsempio` proviene direttamente da `@calvino/nucleo` (`"matematica" | "informatica" | "fisica" | "biologia" | "cosmicomiche"`).

## 2. Flussi di Interazione DOM (Zero `innerHTML`)

1. **Filtro Galleria**:
   - Stato `filtroAttivo: FiltroGalleria` (iniziale `"tutti"`).
   - Alla selezione di un pulsante filtro → aggiorna `aria-pressed`, ridisegna le schede filtrate da `CATALOGO_ESEMPI` e aggiorna il contatore (`Mostrati N di 18 esempi`).
2. **Tab Sintassi**:
   - Stato `sezioneSintassiAttiva` (iniziale `"linguaggio"`).
   - Alla selezione di un tab → aggiorna `aria-selected`, aggiorna il pannello con la tabella corrispondente (e mostra la tavolozza dei 19 `COLORI_ITALIANI` nel tab `Grafica`).
3. **Azione `Prova in console`**:
   - Da **Galleria**: invoca `controllore.inviaTesto("/esempio " + esempio.id)` e scorre a `#console`.
   - Da **Tutorial**: invoca `controllore.caricaFileDaOggetto("lezione_" + lezione.numero + ".calvino", lezione.codice)` e `controllore.inviaTesto("/esegui")`, poi scorre a `#console`.
