# Contratti di Interfaccia: Catalogo Esempi e Comandi Console (Tappa 5)

**Funzionalità**: `005-raccolta-esempi`
**Data**: 2026-12-05

## 1. API Pubblica del Catalogo in `@calvino/nucleo`

Esportata da `packages/nucleo/src/index.ts` (modulo interno `packages/nucleo/src/esempi/catalogo.ts`, zero dipendenze runtime, 100% browser-safe):

```ts
export type IdCategoriaEsempio =
  | "matematica"
  | "informatica"
  | "fisica"
  | "biologia"
  | "cosmicomiche";

export type LivelloEsempio = "base" | "intermedio" | "avanzato";
export type ModalitaEsempio = "testo" | "grafica" | "agenti";

export interface CategoriaEsempio {
  readonly id: IdCategoriaEsempio;
  readonly etichetta: string;
  readonly descrizione: string;
}

export interface RiferimentoCosmicomiche {
  readonly racconto: string;
  readonly libro: string;
  readonly ideaScientifica: string;
}

export interface EsempioDidattico {
  readonly id: string;
  readonly titolo: string;
  readonly categoria: IdCategoriaEsempio;
  readonly livello: LivelloEsempio;
  readonly modalita: ModalitaEsempio;
  readonly descrizione: string;
  readonly percorsoFile: string;
  readonly sorgente: string;
  readonly riferimento?: RiferimentoCosmicomiche;
}

export const CATEGORIE_ESEMPI: readonly CategoriaEsempio[];
export const CATALOGO_ESEMPI: readonly EsempioDidattico[];

export function normalizzaChiaveCatalogo(testo: string): string;
export function trovaCategoriaEsempi(nome: string): CategoriaEsempio | undefined;
export function elencaEsempi(categoria?: IdCategoriaEsempio): readonly EsempioDidattico[];
export function trovaEsempio(id: string): EsempioDidattico | undefined;
export function suggerisciEsempio(input: string): string | undefined;
export function suggerisciCategoriaEsempi(input: string): string | undefined;
export function formattaCatalogoEsempiTesto(categoria?: IdCategoriaEsempio): string;
export function formattaSchedaEsempioTesto(esempio: EsempioDidattico): string;
```

### Regole di Normalizzazione
- `normalizzaChiaveCatalogo(testo)`: applica `trim().toLowerCase()`.
- `trovaCategoriaEsempi("  COSMICOMICHE ")` → restituisce la categoria `cosmicomiche`.
- `trovaEsempio("  Spirale_Logaritmica ")` → restituisce l'esempio `spirale_logaritmica`.

## 2. Contratti Comandi Slash (CLI e Console Web)

| Comando | Argomento | Comportamento Atteso | Errore / Stato Preservato |
| --- | --- | --- | --- |
| `/esempi` | *(vuoto)* | Mostra tutti i 18 esempi raggruppati per le 5 categorie (nella web console anche cliccabili) | Nessun errore |
| `/esempi <categoria>` | Una delle 5 categorie (case-insensitive) | Mostra gli esempi della sola categoria ordinati per livello (`base` → `intermedio` → `avanzato`) | Se categoria non valida: errore in italiano con eventuale suggerimento + elenco delle 5 categorie valide; stato sessione intatto |
| `/esempio <id>` | Identificatore esempio (case-insensitive) | Mostra scheda introduttiva in italiano, imposta file attivo `<id>.calvino`, azzera sessione precedente ed esegue subito l'esempio | Se argomento mancante: errore in italiano che invita a usare `/esempi`; se `<id>` sconosciuto: errore in italiano con `Forse intendevi '<simile>'?`; stato sessione intatto |
| `/aiuto` | *(nessuno)* | Include `/esempi [categoria]` e `/esempio <nome>` nella guida in italiano | — |

## 3. Formato Testuale Condiviso della Scheda Introduttiva (`formattaSchedaEsempioTesto`)

- Per esempi scientifici (`matematica`, `informatica`, `fisica`, `biologia`):
  ```text
  Esempio: <titolo> (<EtichettaCategoria> · <livello> · <modalita>)
  <descrizione>
  ```
- Per esempi `cosmicomiche` (rigorosamente conforme al Principio VI):
  ```text
  Esempio: <titolo> (Cosmicomiche · <livello> · <modalita>)
  <descrizione>
  Riferimento: «<racconto>», in <libro>.
  Idea scientifica: <ideaScientifica>
  ```

## 4. Contratto Interfaccia Web (`@calvino/web`)

- Barra inferiore `.calvino-azioni-rapide`: aggiunge il pulsante `Esempi (/esempi)` (con `aria-label="Mostra il catalogo degli esempi pronti"`).
- Voce trascrizione `tipo: "catalogoEsempi"`:
  - resa interamente tramite `document.createElement` + `textContent` (zero `innerHTML`);
  - ogni voce mostra titolo, identificatore (`/esempio <id>`), livello (`base`/`intermedio`/`avanzato`), modalità (`testo`/`grafica`/`agenti`) e un pulsante `Esegui` (o riga pulsante) che invoca `controllore.inviaTesto("/esempio " + esempio.id)`.
