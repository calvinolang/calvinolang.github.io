# Contratti di Interfaccia: Nuovo Sito Web di Calvino (Tappa 7)

**Funzionalità**: `007-nuovo-sito-web`
**Data**: 2026-12-05

## 1. API di Montaggio del Sito (`packages/web/src/sito/montaSito.ts`)

```ts
export interface OpzioniMontaggioSito {
  readonly opzioniConsole?: OpzioniMontaggio;
}

export interface IstanzaSitoCalvino {
  readonly console: IstanzaConsoleWeb;
  selezionaFiltroGalleria(filtro: FiltroGalleria): void;
  selezionaTabSintassi(id: IdSezioneSintassi): void;
  provaEsempio(id: string): Promise<void>;
  provaLezione(idLezione: string): Promise<void>;
  distruggi(): void;
}

export function montaSitoCalvino(
  contenitore: HTMLElement,
  opzioni?: OpzioniMontaggioSito,
): IstanzaSitoCalvino;
```

## 2. Sezioni Pubbliche della Pagina (`index.html`)

| Ancora | Ruolo | Elementi Chiave |
| --- | --- | --- |
| `#inizio` | Apertura editoriale | Nuovo logo trasparente (`calvino-icona.png`), titolo, prosa originale in stile limpido ed esatto, CTA `Prova subito in console` e `Esplora i 18 esempi` |
| `#console` | Console web integrata | Contenitore `montaConsoleWeb` completo (REPL, `Grafica` lazy, `Agenti`, `/esempi`, `/salva`, `/carica`) |
| `#tutorial` | Tutorial progressivo | 8 lezioni numerate con spiegazione, codice sorgente e pulsante `Prova in console` |
| `#sintassi` | Riferimento sintassi e librerie | 5 tab (`Linguaggio`, `Tipi e operatori`, `Matematica`, `Grafica` + tavolozza colori, `Agenti`) e nota sull'esclusione delle classi |
| `#esempi` | Galleria interattiva | 6 filtri (`Tutti` + 5 categorie), 18 schede da `CATALOGO_ESEMPI`, codice espandibile `<details>`, riferimento *Cosmicomiche* conforme al Principio VI, pulsante `Prova in console` |
| `#strumenti` | CLI e VS Code | Istruzioni in italiano per la riga di comando (`calvino`) e l'estensione Visual Studio Code |
| `footer` | Piè di pagina | Versione, licenza MIT, nota esplicita di omaggio indipendente e diritto d'autore (Principio VI) |

## 3. Contratto di Pubblicazione GitHub Pages (`scripts/pubblica-sito.mjs`)

- Esegue o presuppone `npm run build --workspace=@calvino/web`.
- Copia `packages/web/dist/index.html` → `index.html` (radice repository).
- Sostituisce integralmente `assets/` nella radice con `packages/web/dist/assets/` (rimuovendo vecchi bundle obsoleti).
- Garantisce che `index.html` faccia riferimento esclusivamente a percorsi relativi `./assets/...` esistenti su disco.
