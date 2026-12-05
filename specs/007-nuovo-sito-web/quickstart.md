# Guida Rapida di Validazione: Nuovo Sito Web di Calvino (Tappa 7)

**Funzionalità**: `007-nuovo-sito-web`
**Riferimenti**: [data-model.md](data-model.md) · [contracts/sito-web.md](contracts/sito-web.md)

## Prerequisiti

- Node.js `>= 22.0.0`
- Dipendenze del monorepo installate (`npm install`)

## 1. Compilazione Completa, Pubblicazione Sito e Controllo Tipi

```bash
npm run build
node scripts/pubblica-sito.mjs
npm run typecheck
```

**Esito atteso**:
- Tutti i 4 workspace (`@calvino/nucleo`, `@calvino/cli`, `@calvino/web`, `calvino-vscode`) compilano con 0 errori.
- Alla radice del repository sono presenti il nuovo `index.html` e la cartella `assets/` con tutti gli asset referenziati (incluso il nuovo logo trasparente e `p5.min-*.js` in chunk separato lazy).

## 2. Suite Completa di Test Automatici

```bash
npm test
```

**Esito atteso**:
- Tutti i nuovi test del sito (`packages/web/test/sito.test.ts`):
  - tutte le 8 lezioni del tutorial compilano ed eseguono con 0 errori nel nucleo unico;
  - il montaggio DOM mostra il nuovo logo trasparente, tutte le sezioni (`#inizio`, `#console`, `#tutorial`, `#sintassi`, `#esempi`, `#strumenti`, `footer`), i 5 tab sintassi e tutti i 18 esempi;
  - i filtri della galleria (incluso `Cosmicomiche`) e il clic su `Prova in console` (da tutorial e da galleria) funzionano end-to-end;
  - audit italianità (Principio I) e diritto d'autore (Principio VI) con 0 violazioni.
- `packages/web/test/integrita.test.ts`: conferma la presenza della nuova pubblicazione statica alla radice (`index.html`, `assets/`), la rimozione dei vecchi file Groovy 2015 e `dependencies: {}` in `@calvino/nucleo`.
- Zero regressioni sui 211 test delle Tappe 1–6.

## 3. Anteprima Locale del Nuovo Sito

```bash
npm run dev --workspace=@calvino/web
```

Verificare nel browser:
1. Nuovo logo trasparente nell'intestazione, nell'apertura e nella console.
2. Stile editoriale italiano limpido e responsivo (desktop e mobile).
3. Clic su `Prova in console` in una lezione del tutorial, in un esempio grafico (`spirale_logaritmica`) e in uno ad agenti (`ecosistema_lupi_pecore`).
4. Filtri della galleria esempi e tab della guida sintassi.
5. Nota sul diritto d'autore nel piè di pagina.
